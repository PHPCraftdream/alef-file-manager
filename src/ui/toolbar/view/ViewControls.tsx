import { bind } from '@react-carburetor/core';
import { createRef } from 'react';
import type { SortColumn } from '#src/logic/files/entries/types.ts';
import { styleOf } from '#src/logic/view/style/styleOf.ts';
import type { Style } from '#src/logic/view/style/types.ts';
import type { Part } from '#src/stores/folder/types.ts';
import { RESULTS } from '#src/search/results/resultsPane.ts';
import { appToken } from '#src/stores/app/appToken.ts';
import { settingsToken } from '#src/stores/settings/settingsToken.ts';
import { paneOf } from '#src/stores/tabs/paneOf.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { ChoiceGroup, type Choice } from '#src/ui/common/ChoiceGroup.tsx';
import { IconButton } from '#src/ui/common/IconButton.tsx';
import { DropChoice } from './DropChoice.tsx';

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

/** The columns of what a search found. */
const FOUND: readonly Choice[] = [COLUMNS[0], { value: 'path', label: 'path' }, ...COLUMNS.slice(1)];

const GROUPS: readonly Choice[] = [
  { value: 'none', label: 'groupNone' },
  { value: 'day', label: 'groupDay' },
  { value: 'week', label: 'groupWeek' },
  { value: 'month', label: 'groupMonth' },
];

const FILTER: readonly Choice[] = [{ value: 'filter', label: 'filter', icon: 'filter' }];

/** The space between the groups of the bar and around them, with a little to spare. */
const GAP = 8;
const SPARE = 20;

/** Whether the group stands on the same line as the first one. */
function onFirstLine(group: HTMLElement, _: number, [first]: readonly HTMLElement[]): boolean {
  return group.offsetTop <= first.offsetTop;
}

/** The width of the groups before and of this one, with the space after it. */
function widthWith(width: number, group: HTMLElement): number {
  return width + group.offsetWidth + GAP;
}

/** The view, the order and the grouping of the list of a pane, or of one half of it. */
export class ViewControls extends AppComponent<{ pane: number; part: Part }, { folded: boolean }> {
  private readonly bar = createRef<HTMLDivElement>();
  private observer: ResizeObserver | null = null;
  /** The width the bar needs with every choice in sight, as measured when it did not have it. */
  private needed = 0;
  state = { folded: false };

  /** Draws the groups of choices, folded into lists where the bar is too narrow for them. */
  render() {
    const { pane, part } = this.props;
    const state = this.useCarburetor(this.resolve(tabsToken));
    const shown = paneOf(state, pane);
    if (!shown) return null;
    const short = part !== 'all' || (state.tabs[state.active]?.panes.length ?? 0) > 1;
    const style = styleOf(shown, part);
    const { folded } = this.state;
    return (
      <div ref={this.bar} className="view-bar">
        {folded ? (
          <DropChoice legend={this.translate('view')} choices={VIEWS} chosen={style.view} onChoose={this.look} />
        ) : (
          <ChoiceGroup legend={this.translate('view')} choices={VIEWS} chosen={[style.view]} onChoose={this.look}
            inline bare />
        )}
        {this.renderOrder(style.sort.column, style.sort.descending, short)}
        {folded ? (
          <DropChoice legend={this.translate('groupBy')} choices={GROUPS} chosen={style.group} onChoose={this.group}
            mark="group" end />
        ) : (
          <ChoiceGroup legend={this.translate('groupBy')} choices={GROUPS} chosen={[style.group]}
            onChoose={this.group} inline bare={short} />
        )}
        <ChoiceGroup legend={this.translate('filter')} choices={FILTER} onChoose={this.filter} inline bare
          chosen={shown.filters[part] === undefined ? [] : ['filter']} />
      </div>
    );
  }

  /** The column to order by and the direction. */
  private renderOrder(column: SortColumn, descending: boolean, short: boolean) {
    const direction = (
      <IconButton icon={descending ? 'descending' : 'ascending'} onClick={this.reverse}
        label={this.translate(descending ? 'descending' : 'ascending')} />
    );
    const columns = this.props.pane === RESULTS ? FOUND : COLUMNS;
    if (this.state.folded) {
      return (
        <DropChoice legend={this.translate('sortBy')} choices={columns} chosen={column} onChoose={this.order}>
          {direction}
        </DropChoice>
      );
    }
    return (
      <ChoiceGroup legend={this.translate('sortBy')} choices={columns} chosen={[column]} onChoose={this.order} inline
        bare={short}>
        {direction}
      </ChoiceGroup>
    );
  }

  /** Follows the width of the bar. */
  componentDidMount(): void {
    super.componentDidMount();
    window.addEventListener('resize', this.fit);
    if (typeof ResizeObserver === 'function' && this.bar.current) {
      this.observer = new ResizeObserver(this.fit);
      this.observer.observe(this.bar.current);
    }
    this.fit();
  }

  /** A change of the pane may change what fits. */
  componentDidUpdate(previous: { pane: number; part: Part }): void {
    super.componentDidUpdate(previous);
    this.fit();
  }

  /** Stops following the width. */
  componentWillUnmount(): void {
    super.componentWillUnmount();
    window.removeEventListener('resize', this.fit);
    this.observer?.disconnect();
  }

  /** Folds the groups when they take a second line, and unfolds them when they fit in one again. */
  @bind
  private fit(): void {
    const bar = this.bar.current;
    if (!bar) return;
    if (this.state.folded) {
      if (bar.clientWidth >= this.needed) this.setState({ folded: false });
      return;
    }
    const groups = [...bar.children] as HTMLElement[];
    if (groups.every(onFirstLine)) return;
    this.needed = groups.reduce(widthWith, SPARE);
    this.setState({ folded: true });
  }

  /** The store of the tabs, with the commands given to this pane. */
  private here() {
    const tabs = this.resolve(tabsToken);
    tabs.focus(this.props.pane);
    return tabs;
  }

  /** Remembers the choice for the tabs to come. */
  private keep(key: keyof Style): void {
    const pane = this.here().list();
    const settings = this.resolve(settingsToken);
    if (pane && this.props.pane === RESULTS) settings.keepSearch(pane);
    else if (pane) settings.keep(key, pane, this.props.part);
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

  /** Opens the filter of the list, or takes it away. */
  @bind
  private filter(): void {
    const { pane, part } = this.props;
    const tabs = this.here();
    const open = tabs.list()?.filters[part] !== undefined;
    tabs.setFilter(part, open ? undefined : '');
    if (!open) this.resolve(appToken).askFilter(pane, part);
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
    const pane = this.here().list();
    if (pane) this.order(styleOf(pane, this.props.part).sort.column);
  }
}
