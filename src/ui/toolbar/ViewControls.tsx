import { bind } from '@react-carburetor/core';
import type { SortColumn } from '#src/logic/files/entries/types.ts';
import { styleOf } from '#src/logic/view/style/styleOf.ts';
import type { Half, Style } from '#src/logic/view/style/types.ts';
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

const HALVES: readonly Choice[] = [
  { value: 'dirs', label: 'folders' },
  { value: 'files', label: 'files' },
];

/** The view, the order and the grouping of one pane, or of the half of it that is used. */
export class ViewControls extends AppComponent<{ pane: number }> {
  /** Draws the groups of choices; a split pane leaves the name of the order out. */
  render() {
    const state = this.useCarburetor(this.resolve(tabsToken));
    const shown = paneOf(state, this.props.pane);
    if (!shown) return null;
    const split = (state.tabs[state.active]?.panes.length ?? 0) > 1;
    const apart = shown.parts !== 'mixed';
    const style = styleOf(shown, apart ? shown.half : 'all');
    return (
      <div className="view-bar">
        {apart && (
          <ChoiceGroup legend={this.translate('settingsFor')} choices={HALVES} chosen={[shown.half]}
            onChoose={this.turn} inline bare />
        )}
        <ChoiceGroup legend={this.translate('view')} choices={VIEWS} chosen={[style.view]} onChoose={this.look}
          inline bare />
        {this.renderOrder(style.sort.column, style.sort.descending, split || apart)}
        <ChoiceGroup legend={this.translate('groupBy')} choices={GROUPS} chosen={[style.group]} onChoose={this.group}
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

  /** What the controls change: the whole list, or the half in use. */
  private part(): Half | 'all' {
    const pane = this.here().current();
    return pane && pane.parts !== 'mixed' ? pane.half : 'all';
  }

  /** Remembers the choice for the tabs to come. */
  private keep(key: keyof Style, part: Half | 'all'): void {
    const pane = this.here().current();
    if (pane) this.resolve(settingsToken).keep(key, pane, part);
  }

  /** Shows the settings of the other half. */
  @bind
  private turn(half: string): void {
    this.here().turn(half as Half);
  }

  /** Another view. */
  @bind
  private look(view: string): void {
    const part = this.part();
    this.here().restyle(part, { view: view as Style['view'] });
    this.keep('view', part);
  }

  /** Another grouping. */
  @bind
  private group(group: string): void {
    const part = this.part();
    this.here().restyle(part, { group: group as Style['group'] });
    this.keep('group', part);
  }

  /** Folders and files together or apart. */
  @bind
  private parts(parts: string): void {
    this.here().setParts(parts as Settings['parts']);
    this.resolve(settingsToken).change('parts', parts as Settings['parts']);
  }

  /** Orders by the column; the chosen one turns around. */
  @bind
  private order(column: string): void {
    const part = this.part();
    this.here().sortBy(column as SortColumn, part);
    this.keep('sort', part);
  }

  /** Turns the order around. */
  @bind
  private reverse(): void {
    const part = this.part();
    const pane = this.here().current();
    if (pane) this.order(styleOf(pane, part).sort.column);
  }
}
