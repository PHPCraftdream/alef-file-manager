import { bind } from '@react-carburetor/core';
import type { MouseEvent } from 'react';
import type { Entry, SortColumn } from '#src/logic/files/entries/types.ts';
import type { ViewKind } from '#src/logic/view/geometry/types.ts';
import { modeOf } from '#src/logic/view/selection/modeOf.ts';
import { select } from '#src/logic/view/selection/select.ts';
import { appToken } from '#src/stores/app/appToken.ts';
import { openEntry } from '#src/stores/app/openEntry.ts';
import { listTokens } from '#src/search/results/listTokens.ts';
import type { Part } from '#src/stores/folder/types.ts';
import { paneOf } from '#src/stores/tabs/paneOf.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { FileIcon } from '#src/ui/common/FileIcon.tsx';
import { TableCells } from './TableCells.tsx';

export interface FileItemProps {
  pane: number;
  /** Which entries the list of the item shows. */
  part: Part;
  /** The columns the table has room for. */
  columns: readonly SortColumn[];
  entry: Entry;
  index: number;
  view: ViewKind;
  mark: 'none' | 'selected' | 'cursor' | 'marked';
  selected: boolean;
  left: number;
  top: number;
  width: number;
  height: number;
}

/** One entry of the list, in the look of the view. */
export class FileItem extends AppComponent<FileItemProps> {
  /** Draws the entry where the list puts it. */
  render() {
    const { entry, index, view, mark, selected, left, top, width, height } = this.props;
    const style = { insetInlineStart: left, top, width, height };
    return (
      // The grid holds the focus and handles the keys for its rows.
      /* oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus
         -- the grid has the focus and the keys */
      <div role="row" id={`row-${this.props.pane}-${this.props.part}-${index}`} aria-rowindex={index + 2}
        aria-selected={selected} data-mark={mark} title={this.hint()}
        className={view === 'icons' ? 'file-tile' : 'file-row'} style={style} onClick={this.pick}
        onDoubleClick={this.open} onAuxClick={this.aside}>
        {view === 'table' ? <TableCells entry={entry} columns={this.props.columns} />
          : this.renderName(view === 'icons')}
      </div>
    );
  }

  /** What a hit says in full: its path and its matching line. */
  private hint(): string | undefined {
    const { path, found } = this.props.entry;
    if (!found) return undefined;
    return found.line === undefined ? path : `${path}\n${found.line}: ${found.text}`;
  }

  /** The icon and the name, side by side or one above the other. */
  private renderName(large: boolean) {
    const { kind, name, hidden } = this.props.entry;
    return (
      <span role="gridcell" className={large ? 'tile-cell' : 'name-cell'}>
        <FileIcon kind={kind} name={name} large={large} />
        <bdi className={large ? 'tile-name' : 'file-name'} data-hidden={hidden}>{name}</bdi>
      </span>
    );
  }

  /** Selects with the pointer. */
  @bind
  private pick(event: MouseEvent): void {
    const { pane, part, index } = this.props;
    const tabs = this.resolve(tabsToken);
    // The number of the row counts only what the filter leaves.
    const filter = paneOf(tabs.getData(), pane)?.filters[part];
    const { rows } = this.resolve(listTokens[pane]).getData().listing.part(part).matching(filter);
    const mode = modeOf(event);
    tabs.select((selection) => select(selection, rows, index, mode));
  }

  /** Opens the entry. */
  @bind
  private open(): void {
    void openEntry(this.props.entry, { tabs: this.resolve(tabsToken), app: this.resolve(appToken) });
  }

  /** The middle button opens a folder in a tab of its own. */
  @bind
  private aside(event: MouseEvent): void {
    if (event.button !== 1 || this.props.entry.kind !== 'dir') return;
    void openEntry(this.props.entry, { tabs: this.resolve(tabsToken), app: this.resolve(appToken), newTab: true });
  }
}
