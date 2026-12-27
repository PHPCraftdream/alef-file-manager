import { bind } from '@react-carburetor/core';
import type { SortColumn } from '#src/logic/files/entries/types.ts';
import { nameOf } from '#src/logic/files/paths/nameOf.ts';
import type { ViewKind } from '#src/logic/view/geometry/types.ts';
import { settingsToken } from '#src/stores/settings/settingsToken.ts';
import { paneOf } from '#src/stores/tabs/paneOf.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { ChoiceGroup, type Choice } from '#src/ui/common/ChoiceGroup.tsx';
import { IconButton } from '#src/ui/common/IconButton.tsx';

const VIEWS: readonly Choice[] = [
  { value: 'table', label: 'viewTable', icon: 'table' },
  { value: 'list', label: 'viewList', icon: 'rows' },
  { value: 'icons', label: 'viewIcons', icon: 'tiles' },
];

const COLUMNS: readonly Choice[] = [
  { value: 'name', label: 'name' },
  { value: 'size', label: 'size' },
  { value: 'type', label: 'type' },
  { value: 'modified', label: 'modified' },
];

/** The view and the order of one pane. */
export class ViewControls extends AppComponent<{ pane: number }> {
  /** Draws the groups of choices; in a split tab the folder of the pane is named. */
  render() {
    const state = this.useCarburetor(this.resolve(tabsToken));
    const shown = paneOf(state, this.props.pane);
    if (!shown) return null;
    const split = (state.tabs[state.active]?.panes.length ?? 0) > 1;
    const { path } = shown.history.current;
    return (
      <div className="view-bar">
        {split && <bdi className="pane-title" title={path}>{nameOf(path)}</bdi>}
        <ChoiceGroup legend={this.translate('view')} choices={VIEWS} chosen={[shown.view]} onChoose={this.look}
          inline bare />
        {this.renderOrder(shown.sort.column, shown.sort.descending, split)}
      </div>
    );
  }

  /** The column to order by and the direction. */
  private renderOrder(column: SortColumn, descending: boolean, short: boolean) {
    return (
      <ChoiceGroup legend={this.translate('sortBy')} choices={COLUMNS} chosen={[column]} onChoose={this.order} inline
        bare={short}>
        <IconButton icon={descending ? 'descending' : 'ascending'} onClick={this.reverse}
          label={this.translate(descending ? 'descending' : 'ascending')} />
      </ChoiceGroup>
    );
  }

  /** The store of the tabs, with the commands given to this pane. */
  private here() {
    const tabs = this.resolve(tabsToken);
    tabs.focus(this.props.pane);
    return tabs;
  }

  /** Changes the view of the pane and of the tabs to come. */
  @bind
  private look(view: string): void {
    this.here().setView(view as ViewKind);
    this.resolve(settingsToken).change('view', view as ViewKind);
  }

  /** Orders by the column; the chosen one turns around. */
  @bind
  private order(column: string): void {
    const sort = this.here().sortBy(column as SortColumn);
    if (sort) this.resolve(settingsToken).change('sort', sort);
  }

  /** Turns the order around. */
  @bind
  private reverse(): void {
    const column = this.here().current()?.sort.column;
    if (column) this.order(column);
  }
}
