import { bind } from '@react-carburetor/core';
import { folderTokens } from '#src/stores/folder/folderTokens.ts';
import type { Part } from '#src/stores/folder/types.ts';
import { paneOf } from '#src/stores/tabs/paneOf.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import type { Parts } from '#src/stores/tabs/types.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { NavButtons } from '#src/ui/toolbar/NavButtons.tsx';
import { FilterBar } from '#src/ui/toolbar/view/FilterBar.tsx';
import { PartsControls } from '#src/ui/toolbar/view/PartsControls.tsx';
import { PathBar } from '#src/ui/toolbar/PathBar.tsx';
import { ViewControls } from '#src/ui/toolbar/view/ViewControls.tsx';
import { ErrorPanel } from './ErrorPanel.tsx';
import { FileView } from './FileView.tsx';

/** One folder of the shown tab with its address, view and order, or why it cannot be shown. */
export class Pane extends AppComponent<{ pane: number }> {
  /** The list stays mounted so that focus and size survive an error. */
  render() {
    const { pane } = this.props;
    const folder = this.useCarburetor(this.resolve(folderTokens[pane]));
    const state = this.useCarburetor(this.resolve(tabsToken));
    const tab = state.tabs[state.active];
    const chosen = (tab?.panes.length ?? 0) > 1 && tab?.focus === pane;
    const shown = paneOf(state, pane);
    const current = folder.path === shown?.history.current.path;
    const parts = shown?.parts ?? 'mixed';
    const failed = current && folder.status === 'error';
    return (
      // The pane only notes where the pointer and the focus are; its controls handle them.
      /* oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- it takes no action of its own */
      <div className="pane-box" onFocus={this.take} onMouseDownCapture={this.take}>
        {chosen && <span aria-hidden="true" className="pane-mark" />}
        <div className="tool-bar">
          <NavButtons pane={pane} />
          <PathBar pane={pane} />
          <PartsControls pane={pane} />
        </div>
        <div className={failed ? 'hidden-panel' : parts === 'beside' ? 'beside-panel' : 'view-panel'}>
          {this.renderLists(parts)}
        </div>
        {failed && <ErrorPanel code={folder.error} pane={pane} />}
      </div>
    );
  }

  /** One list, or the folders and the files each in its half. */
  private renderLists(parts: Parts) {
    if (parts === 'mixed') return this.renderList('all');
    return (
      <>
        {this.renderList('dirs')}
        <span aria-hidden="true" className={parts === 'beside' ? 'rule-upright' : 'rule-level'} />
        {this.renderList('files')}
      </>
    );
  }

  /** A list under its own view bar and filter; a half is named after what it holds. */
  private renderList(part: Part) {
    const { pane } = this.props;
    const name = part === 'all' ? undefined : this.translate(part === 'dirs' ? 'folders' : 'files');
    return (
      <section key={part} data-part={part} className="view-panel" aria-label={name}>
        <ViewControls pane={pane} part={part} />
        <FilterBar pane={pane} part={part} />
        <FileView pane={pane} part={part} />
      </section>
    );
  }

  /** The commands go to this pane from now on. */
  @bind
  private take(): void {
    this.resolve(tabsToken).focus(this.props.pane);
  }
}
