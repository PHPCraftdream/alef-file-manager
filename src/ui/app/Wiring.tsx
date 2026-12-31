import { bind } from '@react-carburetor/core';
import i18next from 'i18next';
import { isWithin } from '#src/logic/files/paths/isWithin.ts';
import { copyHalves } from '#src/logic/view/style/copyHalves.ts';
import { copyStyle } from '#src/logic/view/style/copyStyle.ts';
import { rootFolder } from '#src/native/prefs/rootFolder.ts';
import { projectArgument } from '#src/native/prefs/projects/argument.ts';
import { RESULTS } from '#src/search/results/resultsPane.ts';
import { resultsToken } from '#src/search/results/resultsToken.ts';
import { searchToken } from '#src/search/searchToken.ts';
import type { Search } from '#src/search/types.ts';
import { appToken } from '#src/stores/app/appToken.ts';
import { openProject } from '#src/stores/app/project/open.ts';
import { folderTokens } from '#src/stores/folder/folderTokens.ts';
import type { FolderStatus, Loaded } from '#src/stores/folder/types.ts';
import { placesToken } from '#src/stores/places/placesToken.ts';
import { settingsToken } from '#src/stores/settings/settingsToken.ts';
import { paneOf } from '#src/stores/tabs/paneOf.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { transferToken } from '#src/stores/transfer/transferToken.ts';
import { rootOf } from '#src/stores/tree/rootOf.ts';
import { treeToken } from '#src/stores/tree/treeToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { selectors } from './selectors.ts';

/** The state of a search as that of a list. */
const SHOWN: Record<Search['status'], FolderStatus> = {
  idle: 'loading', running: 'reading', done: 'ready', stopped: 'ready', failed: 'ready',
};

/** Sets the language of the document and its direction. */
function applyLanguage(language: string): void {
  document.documentElement.lang = language;
  document.documentElement.dir = language === 'he' ? 'rtl' : 'ltr';
  void i18next.changeLanguage(language);
}

/** Chooses the colours of the document. */
function applyTheme(theme: string): void {
  document.documentElement.dataset.theme = theme;
}

/** Connects the stores to each other; draws nothing. */
export class Wiring extends AppComponent {
  /** Nothing to draw. */
  render() {
    return null;
  }

  /** Declares who follows whom. */
  protected useEffects(): void {
    const settings = this.resolve(settingsToken);
    const tabs = this.resolve(tabsToken);
    this.useEffect('boot', this.boot, []);
    this.useEvent(settings, 'failed', this.resolve(appToken).fail);
    this.useEvent(this.resolve(appToken), 'project', this.open);
    this.useEvent(this.resolve(transferToken), 'failed', this.transferFailed);
    this.useEvent(this.resolve(transferToken), 'done', this.refresh);
    this.useEvent(this.resolve(placesToken), 'unmounted', this.unmounted);
    this.useEvent(this.resolve(folderTokens[0]), 'loaded', this.loaded);
    this.useEvent(this.resolve(folderTokens[1]), 'loaded', this.loaded);
    this.useStoreEffect('language', settings, selectors.language, applyLanguage);
    this.useStoreEffect('tabs', tabs, selectors.open, this.close);
    this.useStoreEffect('theme', settings, selectors.theme, applyTheme);
    this.useStoreEffect('leftOrder', tabs, selectors.leftOrder, this.arrange);
    this.useStoreEffect('rightOrder', tabs, selectors.rightOrder, this.arrange);
    this.useStoreEffect('listed', settings, selectors.listed, this.arrange);
    this.useStoreEffect('resultsOrder', tabs, selectors.resultsOrder, this.collect);
    this.useStoreEffect('resultsListed', settings, selectors.listed, this.collect);
    this.useStoreEffect('found', this.resolve(searchToken), selectors.found, this.collect);
    this.useStoreEffect('left', tabs, selectors.leftPath, this.showLeft);
    this.useStoreEffect('right', tabs, selectors.rightPath, this.showRight);
    this.useStoreEffect('focused', tabs, selectors.shownPath, this.reveal);
    this.useStoreEffect('follow', settings, selectors.following, this.reveal);
  }

  /** A closed search tab ends its search. */
  @bind
  private close(open: string): void {
    this.resolve(searchToken).retain(open.split(' '));
  }

  /** Follows the window and opens the first folder. */
  @bind
  private boot(): () => void {
    void this.start().catch(this.resolve(appToken).fail);
    return this.resolve(appToken).watchWindow();
  }

  /** Reads the settings and opens the first tab. */
  private async start(): Promise<void> {
    const settings = this.resolve(settingsToken);
    await settings.load();
    const project = await projectArgument();
    const restored = project !== undefined && (await openProject(project, this.workspace()));
    if (!restored) this.resolve(tabsToken).open(await rootFolder(), settings.getData());
    this.resolve(placesToken).start();
  }

  /** The stores a project is restored into. */
  private workspace() {
    return { app: this.resolve(appToken), settings: this.resolve(settingsToken), tabs: this.resolve(tabsToken) };
  }

  /** Opens the project of a file picked in a list or in the side panel. */
  @bind
  private open(file: string): void {
    void openProject(file, this.workspace());
  }

  /** Reads the folder of the first pane. */
  @bind
  private showLeft(path: string): void {
    this.arrange();
    this.resolve(folderTokens[0]).show(path);
  }

  /** Reads the folder of the second pane. */
  @bind
  private showRight(path: string): void {
    this.arrange();
    this.resolve(folderTokens[1]).show(path);
  }

  /** Lists the folders the way their panes and the settings ask. */
  @bind
  private arrange(): void {
    const { showHidden, foldersFirst } = this.resolve(settingsToken).getData();
    folderTokens.forEach((token, index) => {
      const pane = paneOf(this.resolve(tabsToken).getData(), index);
      if (!pane) return;
      const { sort, group } = copyStyle(pane);
      const halves = copyHalves(pane.halves);
      this.resolve(token).arrange({ showHidden, foldersFirst, group, sort, halves });
    });
  }

  /** Lists what the shown search has found, the way its tab asks. */
  @bind
  private collect(): void {
    const state = this.resolve(tabsToken).getData();
    const pane = paneOf(state, RESULTS);
    const search = this.resolve(searchToken);
    const status = search.getData().searches[state.active]?.status;
    if (!pane || !status) return;
    const { foldersFirst } = this.resolve(settingsToken).getData();
    const { sort, group } = copyStyle(pane);
    this.resolve(resultsToken).show(
      { path: state.active, status: SHOWN[status], entries: search.found(state.active) },
      // Whether hidden entries are found was asked of the search itself.
      { showHidden: true, foldersFirst, group, sort, halves: copyHalves(pane.halves) },
    );
  }

  /** Opens the tree down to the shown folder, when asked to. */
  @bind
  private reveal(): void {
    const { follow, showPlaces, showDisks, showPinned, pinned } = this.resolve(settingsToken).getData();
    const path = this.resolve(tabsToken).current()?.history.current.path;
    if (!follow || !path) return;
    const { places, volumes } = this.resolve(placesToken).getData();
    const roots: string[] = showPinned ? [...pinned] : [];
    if (showPlaces) for (const place of places) roots.push(place.path);
    if (showDisks) for (const volume of volumes) roots.push(volume.root);
    const root = rootOf(roots, path);
    if (root !== null) this.resolve(treeToken).reveal(root, path);
  }

  /** A paste ended: the folders and the free space changed. */
  @bind
  private refresh(): void {
    for (const token of folderTokens) this.resolve(token).refresh();
    this.resolve(placesToken).refresh();
  }

  /** A paste or a copy to the clipboard failed. */
  @bind
  private transferFailed(code: string): void {
    this.resolve(appToken).notify('transferFailed', code);
  }

  /** The disk of a shown folder was taken out. */
  @bind
  private unmounted(root: string): void {
    folderTokens.forEach((token, index) => {
      const path = paneOf(this.resolve(tabsToken).getData(), index)?.history.current.path;
      if (path && isWithin(path, root)) this.resolve(token).refresh();
    });
  }

  /** The tree learns from the folder that was read. */
  @bind
  private loaded({ path, entries }: Loaded): void {
    this.resolve(treeToken).adopt(path, entries);
  }
}
