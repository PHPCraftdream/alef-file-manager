import { formatSize } from '#src/logic/view/format/formatSize.ts';
import { summarize } from '#src/logic/view/format/summarize.ts';
import { folderToken } from '#src/stores/folder/folderToken.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { TransferBar } from './TransferBar.tsx';

/** How many entries there are and what is selected. */
export class StatusBar extends AppComponent {
  /** Draws the bar. */
  render() {
    const folder = this.useCarburetor(this.resolve(folderToken));
    const tabs = this.useCarburetor(this.resolve(tabsToken));
    const tab = tabs.tabs[tabs.active];
    const current = folder.path === tab?.history.current.path;
    const rows = folder.status === 'error' ? [] : folder.listing.rows;
    return (
      <footer className="status-bar">
        <output className="status-group">
          <span className="status-text">{this.translate('items', { count: rows.length })}</span>
          {current && tab && this.renderSelection(summarize(rows, tab.selection.selected))}
          {(!current || folder.status === 'reading') && this.renderWord('loading')}
          {!folder.watching && this.renderWord('noWatch')}
        </output>
        <TransferBar />
      </footer>
    );
  }

  /** One remark of the bar. */
  private renderWord(key: string) {
    return <span className="status-text">{this.translate(key)}</span>;
  }

  /** The number of the selected entries and the bytes of the files among them. */
  private renderSelection({ count, files, size }: { count: number; files: number; size: number }) {
    if (count === 0) return null;
    return (
      <>
        <span className="status-text">{this.translate('selected', { count })}</span>
        {files > 0 && <span dir="ltr" className="status-text">{formatSize(size)}</span>}
      </>
    );
  }
}
