import { folderToken } from '#src/stores/folder/folderToken.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { ErrorPanel } from './ErrorPanel.tsx';
import { FileView } from './FileView.tsx';

/** The folder of the shown tab, or why it cannot be shown. */
export class Content extends AppComponent {
  /** The list stays mounted so that focus and size survive an error. */
  render() {
    const folder = this.useCarburetor(this.resolve(folderToken));
    const { tabs, active } = this.useCarburetor(this.resolve(tabsToken));
    const current = folder.path === tabs[active]?.history.current.path;
    const failed = current && folder.status === 'error';
    const empty = current && folder.status === 'ready' && folder.listing.rows.length === 0;
    return (
      <main className="view-area">
        <div className={failed ? 'hidden-panel' : 'view-panel'}>
          <FileView />
        </div>
        {failed && <ErrorPanel code={folder.error} />}
        {empty && <p className="empty-note">{this.translate('empty')}</p>}
      </main>
    );
  }
}
