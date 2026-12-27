import { bind } from '@react-carburetor/core';
import type { SortColumn } from '#src/logic/files/entries/types.ts';
import type { ViewKind } from '#src/logic/view/geometry/types.ts';
import { settingsToken } from '#src/stores/settings/settingsToken.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { ChoiceGroup, type Choice } from '#src/ui/common/ChoiceGroup.tsx';
import { IconButton } from '#src/ui/common/IconButton.tsx';

const VIEWS: readonly Choice[] = [
  { value: 'table', label: 'viewTable' },
  { value: 'list', label: 'viewList' },
  { value: 'icons', label: 'viewIcons' },
];

const COLUMNS: readonly Choice[] = [
  { value: 'name', label: 'name' },
  { value: 'size', label: 'size' },
  { value: 'type', label: 'type' },
  { value: 'modified', label: 'modified' },
];

const SWITCHES: readonly Choice[] = [
  { value: 'foldersFirst', label: 'foldersFirst' },
  { value: 'showHidden', label: 'showHidden' },
];

/** The view, the order and what is listed. */
export class ViewControls extends AppComponent {
  /** Draws the groups of choices. */
  render() {
    const { tabs, active } = this.useCarburetor(this.resolve(tabsToken));
    const { foldersFirst, showHidden } = this.useCarburetor(this.resolve(settingsToken));
    const tab = tabs[active];
    if (!tab) return null;
    const listed = [foldersFirst ? 'foldersFirst' : '', showHidden ? 'showHidden' : ''];
    return (
      <div className="view-bar">
        <ChoiceGroup legend={this.translate('view')} choices={VIEWS} chosen={[tab.view]} onChoose={this.look} inline />
        {this.renderOrder(tab.sort.column, tab.sort.descending)}
        <ChoiceGroup legend={this.translate('files')} choices={SWITCHES} chosen={listed} onChoose={this.flip}
          inline />
      </div>
    );
  }

  /** The column to order by and the direction. */
  private renderOrder(column: SortColumn, descending: boolean) {
    return (
      <ChoiceGroup legend={this.translate('sortBy')} choices={COLUMNS} chosen={[column]} onChoose={this.order} inline>
        <IconButton icon={descending ? 'descending' : 'ascending'} onClick={this.reverse}
          label={this.translate(descending ? 'descending' : 'ascending')} />
      </ChoiceGroup>
    );
  }

  /** Changes the view of the tab and of the tabs to come. */
  @bind
  private look(view: string): void {
    this.resolve(tabsToken).setView(view as ViewKind);
    this.resolve(settingsToken).change('view', view as ViewKind);
  }

  /** Orders by the column; the chosen one turns around. */
  @bind
  private order(column: string): void {
    const sort = this.resolve(tabsToken).sortBy(column as SortColumn);
    if (sort) this.resolve(settingsToken).change('sort', sort);
  }

  /** Turns the order around. */
  @bind
  private reverse(): void {
    const column = this.resolve(tabsToken).current()?.sort.column;
    if (column) this.order(column);
  }

  /** Turns a switch over. */
  @bind
  private flip(key: string): void {
    this.resolve(settingsToken).toggle(key as 'foldersFirst' | 'showHidden');
  }
}
