import { bind } from '@react-carburetor/core';
import i18next from 'i18next';
import { isWithin } from '#src/logic/files/paths/isWithin.ts';
import { rootFolder } from '#src/native/prefs/rootFolder.ts';
import { appToken } from '#src/stores/app/appToken.ts';
import { folderToken } from '#src/stores/folder/folderToken.ts';
import type { Loaded } from '#src/stores/folder/types.ts';
import { placesToken } from '#src/stores/places/placesToken.ts';
import { settingsToken } from '#src/stores/settings/settingsToken.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { transferToken } from '#src/stores/transfer/transferToken.ts';
import { rootOf } from '#src/stores/tree/rootOf.ts';
import { treeToken } from '#src/stores/tree/treeToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { selectors } from './selectors.ts';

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
    this.useEvent(this.resolve(transferToken), 'failed', this.transferFailed);
    this.useEvent(this.resolve(transferToken), 'done', this.refresh);
    this.useEvent(this.resolve(placesToken), 'unmounted', this.unmounted);
    this.useEvent(this.resolve(folderToken), 'loaded', this.loaded);
    this.useStoreEffect('language', settings, selectors.language, applyLanguage);
    this.useStoreEffect('theme', settings, selectors.theme, applyTheme);
    this.useStoreEffect('order', tabs, selectors.tabOrder, this.arrange);
    this.useStoreEffect('listed', settings, selectors.listed, this.arrange);
    this.useStoreEffect('folder', tabs, selectors.shownPath, this.show);
    this.useStoreEffect('follow', settings, selectors.following, this.reveal);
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
    const root = await rootFolder();
    this.resolve(tabsToken).open(root, settings.getData());
    this.resolve(placesToken).start();
  }

  /** Reads the folder of the shown tab. */
  @bind
  private show(path: string): void {
    this.arrange();
    this.resolve(folderToken).show(path);
    this.reveal();
  }

  /** Lists the folder the way the tab and the settings ask. */
  @bind
  private arrange(): void {
    const tab = this.resolve(tabsToken).current();
    if (!tab) return;
    const { showHidden, foldersFirst } = this.resolve(settingsToken).getData();
    this.resolve(folderToken).arrange({ showHidden, foldersFirst, sort: tab.sort });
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

  /** A paste ended: the folder and the free space changed. */
  @bind
  private refresh(): void {
    this.resolve(folderToken).refresh();
    this.resolve(placesToken).refresh();
  }

  /** A paste or a copy to the clipboard failed. */
  @bind
  private transferFailed(code: string): void {
    this.resolve(appToken).notify('transferFailed', code);
  }

  /** The disk of the shown folder was taken out. */
  @bind
  private unmounted(root: string): void {
    const path = this.resolve(tabsToken).current()?.history.current.path;
    if (path && isWithin(path, root)) this.resolve(folderToken).refresh();
  }

  /** The tree learns from the folder that was read. */
  @bind
  private loaded({ path, entries }: Loaded): void {
    this.resolve(treeToken).adopt(path, entries);
  }
}
