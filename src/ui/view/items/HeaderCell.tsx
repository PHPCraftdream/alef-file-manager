import { bind } from '@react-carburetor/core';
import type { SortColumn } from '#src/logic/files/entries/types.ts';
import type { Part } from '#src/stores/folder/types.ts';
import { settingsToken } from '#src/stores/settings/settingsToken.ts';
import { paneOf } from '#src/stores/tabs/paneOf.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';

/** The name of one column; a click orders by it. */
export class HeaderCell extends AppComponent<{ pane: number; part: Part; column: SortColumn }> {
  /** Draws the name and the direction of the order. */
  render() {
    const { column } = this.props;
    const sort = paneOf(this.useCarburetor(this.resolve(tabsToken)), this.props.pane)?.sort;
    const sorted = sort?.column === column;
    const direction = sorted ? (sort.descending ? 'descending' : 'ascending') : 'none';
    // In a half of its own the column of the names says what the half holds.
    const half = column === 'name' && this.props.part !== 'all';
    const title = half ? (this.props.part === 'dirs' ? 'folders' : 'files') : column;
    return (
      <span role="columnheader" aria-sort={direction}
        className={column === 'name' ? 'name-column' : column === 'size' ? 'size-column'
          : column === 'type' ? 'kind-column' : 'date-column'}>
        <button type="button" className={column === 'size' ? 'number-button' : 'header-button'} onClick={this.order}>
          {this.translate(title)}
          {sorted && <span aria-hidden="true" className="sort-mark">{sort.descending ? ' ▼' : ' ▲'}</span>}
        </button>
      </span>
    );
  }

  /** Orders by this column and remembers it for new tabs. */
  @bind
  private order(): void {
    const tabs = this.resolve(tabsToken);
    tabs.focus(this.props.pane);
    const sort = tabs.sortBy(this.props.column);
    if (sort) this.resolve(settingsToken).change('sort', sort);
  }
}
