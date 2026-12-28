import { bind } from '@react-carburetor/core';
import type { SortColumn } from '#src/logic/files/entries/types.ts';
import { settingsToken } from '#src/stores/settings/settingsToken.ts';
import type { Settings } from '#src/stores/settings/types.ts';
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

const GROUPS: readonly Choice[] = [
  { value: 'none', label: 'groupNone' },
  { value: 'day', label: 'groupDay' },
  { value: 'week', label: 'groupWeek' },
  { value: 'month', label: 'groupMonth' },
];

const PARTS: readonly Choice[] = [
  { value: 'mixed', label: 'partsMixed', icon: 'mixed' },
  { value: 'beside', label: 'partsBeside', icon: 'beside' },
  { value: 'stacked', label: 'partsStacked', icon: 'stacked' },
];

/** The view, the order and the grouping of one pane. */
export class ViewControls extends AppComponent<{ pane: number }> {
  /** Draws the groups of choices; a split pane leaves the name of the order out. */
  render() {
    const state = this.useCarburetor(this.resolve(tabsToken));
    const shown = paneOf(state, this.props.pane);
    if (!shown) return null;
    const split = (state.tabs[state.active]?.panes.length ?? 0) > 1;
    return (
      <div className="view-bar">
        <ChoiceGroup legend={this.translate('view')} choices={VIEWS} chosen={[shown.view]} onChoose={this.look}
          inline bare />
        {this.renderOrder(shown.sort.column, shown.sort.descending, split)}
        <ChoiceGroup legend={this.translate('groupBy')} choices={GROUPS} chosen={[shown.group]} onChoose={this.group}
          inline bare={split} />
        <ChoiceGroup legend={this.translate('parts')} choices={PARTS} chosen={[shown.parts]} onChoose={this.parts}
          inline bare />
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

  /** Changes how the pane, and the tabs to come, show a folder. */
  private restyle<K extends 'view' | 'group' | 'parts'>(key: K, value: Settings[K]): void {
    this.here().restyle({ [key]: value });
    this.resolve(settingsToken).change(key, value);
  }

  /** Another view. */
  @bind
  private look(view: string): void {
    this.restyle('view', view as Settings['view']);
  }

  /** Another grouping. */
  @bind
  private group(group: string): void {
    this.restyle('group', group as Settings['group']);
  }

  /** Folders and files together or apart. */
  @bind
  private parts(parts: string): void {
    this.restyle('parts', parts as Settings['parts']);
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
