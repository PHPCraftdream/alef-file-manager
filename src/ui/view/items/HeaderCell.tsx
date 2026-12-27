import { bind } from '@react-carburetor/core';
import type { SortColumn } from '#src/logic/files/entries/types.ts';
import { settingsToken } from '#src/stores/settings/settingsToken.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';

/** The name of one column; a click orders by it. */
export class HeaderCell extends AppComponent<{ column: SortColumn }> {
  /** Draws the name and the direction of the order. */
  render() {
    const { column } = this.props;
    const { tabs, active } = this.useCarburetor(this.resolve(tabsToken));
    const sort = tabs[active]?.sort;
    const sorted = sort?.column === column;
    const direction = sorted ? (sort.descending ? 'descending' : 'ascending') : 'none';
    return (
      <span role="columnheader" aria-sort={direction}
        className={column === 'name' ? 'name-column' : column === 'size' ? 'size-column'
          : column === 'type' ? 'kind-column' : 'date-column'}>
        <button type="button" className="header-button" onClick={this.order}>
          {this.translate(column)}
          {sorted && <span aria-hidden="true" className="sort-mark">{sort.descending ? ' ▼' : ' ▲'}</span>}
        </button>
      </span>
    );
  }

  /** Orders by this column and remembers it for new tabs. */
  @bind
  private order(): void {
    const sort = this.resolve(tabsToken).sortBy(this.props.column);
    if (sort) this.resolve(settingsToken).change('sort', sort);
  }
}
