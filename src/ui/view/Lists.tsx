import type { Part } from '#src/stores/folder/types.ts';
import { paneOf } from '#src/stores/tabs/paneOf.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import type { Parts } from '#src/stores/tabs/types.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { FilterBar } from '#src/ui/toolbar/view/FilterBar.tsx';
import { ViewControls } from '#src/ui/toolbar/view/ViewControls.tsx';
import { FileView } from './FileView.tsx';

/** The list of a pane or of a search, or its folders and files each in a half of their own. */
export class Lists extends AppComponent<{ pane: number; hidden?: boolean }> {
  /** Draws the lists; hidden ones stay mounted. */
  render() {
    const { pane, hidden } = this.props;
    const parts = paneOf(this.useCarburetor(this.resolve(tabsToken)), pane)?.parts ?? 'mixed';
    return (
      <div className={hidden ? 'hidden-panel' : parts === 'beside' ? 'beside-panel' : 'view-panel'}>
        {this.renderLists(parts)}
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
}
