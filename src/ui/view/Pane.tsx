import { bind } from '@react-carburetor/core';
import { folderTokens } from '#src/stores/folder/folderTokens.ts';
import { paneOf } from '#src/stores/tabs/paneOf.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { ViewControls } from '#src/ui/toolbar/ViewControls.tsx';
import { ErrorPanel } from './ErrorPanel.tsx';
import { FileView } from './FileView.tsx';

/** One folder of the shown tab with its view and order, or why it cannot be shown. */
export class Pane extends AppComponent<{ pane: number }> {
  /** The list stays mounted so that focus and size survive an error. */
  render() {
    const { pane } = this.props;
    const folder = this.useCarburetor(this.resolve(folderTokens[pane]));
    const state = this.useCarburetor(this.resolve(tabsToken));
    const tab = state.tabs[state.active];
    const chosen = (tab?.panes.length ?? 0) > 1 && tab?.focus === pane;
    const current = folder.path === paneOf(state, pane)?.history.current.path;
    const failed = current && folder.status === 'error';
    const empty = current && folder.status === 'ready' && folder.listing.rows.length === 0;
    return (
      // The pane only notes where the pointer and the focus are; its controls handle them.
      /* oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- it takes no action of its own */
      <div className="pane-box" onFocus={this.take} onMouseDownCapture={this.take}>
        {chosen && <span aria-hidden="true" className="pane-mark" />}
        <ViewControls pane={pane} />
        <div className={failed ? 'hidden-panel' : 'view-panel'}>
          <FileView pane={pane} />
        </div>
        {failed && <ErrorPanel code={folder.error} pane={pane} />}
        {empty && <p className="empty-note">{this.translate('empty')}</p>}
      </div>
    );
  }

  /** The commands go to this pane from now on. */
  @bind
  private take(): void {
    this.resolve(tabsToken).focus(this.props.pane);
  }
}
