import type { SortColumn } from '#src/logic/files/entries/types.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { HeaderCell } from './HeaderCell.tsx';

const COLUMNS: readonly SortColumn[] = ['name', 'size', 'type', 'modified'];

/** The header of one column. */
function renderColumn(column: SortColumn) {
  return <HeaderCell key={column} column={column} />;
}

/** The names of the columns of the table. */
export class ColumnHeader extends AppComponent<{ scrollbar: number }> {
  /** Draws the header row, as wide as the rows below it. */
  render() {
    return (
      <div role="rowgroup" className="header-group" style={{ paddingInlineEnd: this.props.scrollbar }}>
        <div role="row" aria-rowindex={1} className="header-row">
          {COLUMNS.map(renderColumn)}
        </div>
      </div>
    );
  }
}
