import { bind } from '@react-carburetor/core';
import type { SortColumn } from '#src/logic/files/entries/types.ts';
import { styleOf } from '#src/logic/view/style/styleOf.ts';
import type { Style } from '#src/logic/view/style/types.ts';
import type { Part } from '#src/stores/folder/types.ts';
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

const GROUPS: readonly Choice[] = [
  { value: 'none', label: 'groupNone' },
  { value: 'day', label: 'groupDay' },
  { value: 'week', label: 'groupWeek' },
  { value: 'month', label: 'groupMonth' },
];

/** The view, the order and the grouping of the list of a pane, or of one half of it. */
export class ViewControls extends AppComponent<{ pane: number; part: Part }> {
  /** Draws the groups of choices; where two bars stand side by side the names are left out. */
  render() {
    const { pane, part } = this.props;
    const state = this.useCarburetor(this.resolve(tabsToken));
    const shown = paneOf(state, pane);
    if (!shown) return null;
    const short = part !== 'all' || (state.tabs[state.active]?.panes.length ?? 0) > 1;
    const style = styleOf(shown, part);
    return (
      <div className="view-bar">
        <ChoiceGroup legend={this.translate('view')} choices={VIEWS} chosen={[style.view]} onChoose={this.look}
          inline bare />
        {this.renderOrder(style.sort.column, style.sort.descending, short)}
        <ChoiceGroup legend={this.translate('groupBy')} choices={GROUPS} chosen={[style.group]} onChoose={this.group}
          inline bare={short} />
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

  /** Remembers the choice for the tabs to come. */
  private keep(key: keyof Style): void {
    const pane = this.here().current();
    if (pane) this.resolve(settingsToken).keep(key, pane, this.props.part);
  }

  /** Another view. */
  @bind
  private look(view: string): void {
    this.here().restyle(this.props.part, { view: view as Style['view'] });
    this.keep('view');
  }

  /** Another grouping. */
  @bind
  private group(group: string): void {
    this.here().restyle(this.props.part, { group: group as Style['group'] });
    this.keep('group');
  }

  /** Orders by the column; the chosen one turns around. */
  @bind
  private order(column: string): void {
    this.here().sortBy(column as SortColumn, this.props.part);
    this.keep('sort');
  }

  /** Turns the order around. */
  @bind
  private reverse(): void {
    const pane = this.here().current();
    if (pane) this.order(styleOf(pane, this.props.part).sort.column);
  }
}
