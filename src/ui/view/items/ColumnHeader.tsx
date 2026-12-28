import { bind } from '@react-carburetor/core';
import type { SortColumn } from '#src/logic/files/entries/types.ts';
import type { Part } from '#src/stores/folder/types.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { HeaderCell } from './HeaderCell.tsx';

const COLUMNS: readonly SortColumn[] = ['name', 'size', 'type', 'modified'];

const NARROW_COLUMNS: readonly SortColumn[] = COLUMNS.filter((column) => column !== 'type');

/** The names of the columns of the table. */
export class ColumnHeader extends AppComponent<{ pane: number; part: Part; scrollbar: number; narrow: boolean }> {
  /** Draws the header row, as wide as the rows below it. */
  render() {
    return (
      <div role="rowgroup" className="header-group" style={{ paddingInlineEnd: this.props.scrollbar }}>
        <div role="row" aria-rowindex={1} className="header-row">
          {(this.props.narrow ? NARROW_COLUMNS : COLUMNS).map(this.renderColumn)}
        </div>
      </div>
    );
  }

  /** The header of one column. */
  @bind
  private renderColumn(column: SortColumn) {
    return <HeaderCell key={column} pane={this.props.pane} part={this.props.part} column={column} />;
  }
}
