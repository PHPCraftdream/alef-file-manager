import { bind } from '@react-carburetor/core';
import { createRef, type KeyboardEvent, type UIEvent } from 'react';
import { geometryOf } from '#src/logic/view/geometry/geometryOf.ts';
import type { ViewKind } from '#src/logic/view/geometry/types.ts';
import { rowPool } from '#src/logic/view/scroll/rowPool.ts';
import { virtualRange } from '#src/logic/view/scroll/virtualRange.ts';
import type { Selection } from '#src/logic/view/selection/Selection.ts';
import { appToken } from '#src/stores/app/appToken.ts';
import { folderTokens } from '#src/stores/folder/folderTokens.ts';
import type { Listed } from '#src/stores/folder/Listing.ts';
import { paneOf } from '#src/stores/tabs/paneOf.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { Scrollbar } from '#src/ui/common/Scrollbar.tsx';
import { ColumnHeader } from './items/ColumnHeader.tsx';
import { FileItem, type FileItemProps } from './items/FileItem.tsx';
import { followList, type Shown } from './behavior/followList.ts';
import { viewKeys, type Typed } from './behavior/viewKeys.ts';

export interface Size {
  width: number;
  height: number;
  scrollbar: number;
}

type Picked = Pick<Selection, 'selected' | 'cursor'>;

interface State extends Size {
  scrollTop: number;
}

/** How an entry is marked: selected, under the cursor, both or neither. */
function markOf(selected: boolean, cursor: boolean): FileItemProps['mark'] {
  if (cursor) return selected ? 'marked' : 'cursor';
  return selected ? 'selected' : 'none';
}

/** Below this width the table has no room for the type of an entry. */
const NARROW = 620;

const NOTHING: Picked = { selected: new Set<string>(), cursor: null };

/** The virtualised list of the folder of a pane, in its view. */
export class FileView extends AppComponent<{ pane: number }, State> {
  private readonly grid = createRef<HTMLDivElement>();
  private readonly body = createRef<HTMLDivElement>();
  private readonly typed: Typed = { text: '', at: 0 };
  private shown: Shown | null = null;
  private drawn: Shown | null = null;
  private observer: ResizeObserver | null = null;
  state: State = { width: 800, height: 600, scrollbar: 0, scrollTop: 0 };

  /** Draws the header and the rows in view. */
  render() {
    const { pane } = this.props;
    const folder = this.useCarburetor(this.resolve(folderTokens[pane]));
    const shown = paneOf(this.useCarburetor(this.resolve(tabsToken)), pane);
    const current = folder.path === shown?.history.current.path;
    const view: ViewKind = shown?.view ?? 'table';
    const selection = current && shown ? shown.selection : NOTHING;
    const { listing, path, revision } = folder;
    const geometry = geometryOf(view, this.state.width);
    const cursor = listing.indexOf(selection.cursor);
    this.shown = { ...geometry, listing, path, revision, cursor: selection.cursor };
    return (
      <div ref={this.grid} role="grid" tabIndex={0} aria-label={this.translate('files')} aria-multiselectable="true"
        aria-busy={!current || folder.status === 'reading'} aria-rowcount={listing.rows.length + 1}
        aria-activedescendant={cursor >= 0 ? `row-${pane}-${cursor}` : undefined} className="file-grid"
        onKeyDown={this.press}>
        {view === 'table' && (
          <ColumnHeader pane={pane} scrollbar={this.state.scrollbar} narrow={this.state.width < NARROW} />
        )}
        <div role="presentation" className="scroll-box">
          <div ref={this.body} role="rowgroup" className="grid-body" onScroll={this.scroll}>
            {this.renderItems(listing, selection, view)}
          </div>
          {current && folder.status === 'ready' && listing.rows.length === 0 && (
            <p className="empty-note">{this.translate('empty')}</p>
          )}
          <Scrollbar top={this.state.scrollTop} view={this.state.height} onScroll={this.scrollTo}
            total={Math.ceil(listing.rows.length / geometry.columns) * geometry.rowHeight} />
        </div>
      </div>
    );
  }

  /** The canvas as tall as all rows, with the rows in view on it. */
  private renderItems(listing: Listed, selection: Picked, view: ViewKind) {
    const { columns, itemWidth, rowHeight } = geometryOf(view, this.state.width);
    const { scrollTop, height } = this.state;
    const count = Math.ceil(listing.rows.length / columns);
    const { first, end } = virtualRange({ scrollTop, height, rowHeight, count });
    const items = [];
    const pool = rowPool(height, rowHeight, columns);
    for (let index = first * columns; index < Math.min(listing.rows.length, end * columns); index++) {
      const entry = listing.rows[index];
      const selected = selection.selected.has(entry.path);
      items.push(
        <FileItem key={index % pool} pane={this.props.pane} entry={entry} index={index} view={view}
          selected={selected} mark={markOf(selected, selection.cursor === entry.path)}
          left={(index % columns) * itemWidth} top={Math.floor(index / columns) * rowHeight} width={itemWidth}
          height={rowHeight} narrow={this.state.width < NARROW} />,
      );
    }
    return <div role="presentation" className="grid-canvas" style={{ height: count * rowHeight }}>{items}</div>;
  }

  /** Takes the focus and follows the size of the list. */
  componentDidMount(): void {
    super.componentDidMount();
    if (this.resolve(tabsToken).focused() === this.props.pane) this.grid.current?.focus();
    window.addEventListener('resize', this.measure);
    if (typeof ResizeObserver === 'function' && this.body.current) {
      this.observer = new ResizeObserver(this.measure);
      this.observer.observe(this.body.current);
    }
    this.settle();
  }

  /** Keeps the scroll right after every change. */
  componentDidUpdate(previous: { pane: number }): void {
    super.componentDidUpdate(previous);
    this.settle();
    // The pane that had the focus is gone: the list that takes the commands now takes the keys too.
    if (document.activeElement === document.body && this.resolve(tabsToken).focused() === this.props.pane) {
      this.grid.current?.focus();
    }
  }

  /** Stops following the size. */
  componentWillUnmount(): void {
    super.componentWillUnmount();
    window.removeEventListener('resize', this.measure);
    this.observer?.disconnect();
  }

  /** Measures, and moves the scroll the way the list changed. */
  private settle(): void {
    this.measure();
    const element = this.body.current;
    const before = this.drawn;
    const after = this.shown;
    this.drawn = after;
    if (!element || !after) return;
    followList(element, before, after);
    if (element.scrollTop !== this.state.scrollTop) this.setState({ scrollTop: element.scrollTop });
  }

  /** Takes the size of the list; the scrollbar comes and goes with the number of rows. */
  @bind
  private measure(): void {
    const element = this.body.current;
    if (!element) return;
    // The rows live on the canvas, which stands clear of the edges of the list.
    const width = element.firstElementChild?.clientWidth ?? element.clientWidth;
    const height = element.clientHeight;
    const scrollbar = element.offsetWidth - element.clientWidth;
    const last = this.state;
    if (last.width !== width || last.height !== height || last.scrollbar !== scrollbar) {
      this.setState({ width, height, scrollbar });
    }
  }

  /** The bar moves the list. */
  @bind
  private scrollTo(top: number): void {
    const element = this.body.current;
    if (!element) return;
    element.scrollTop = top;
    this.setState({ scrollTop: element.scrollTop });
  }

  /** The list was scrolled. */
  @bind
  private scroll(event: UIEvent<HTMLDivElement>): void {
    this.setState({ scrollTop: event.currentTarget.scrollTop });
  }

  /** Keys of the list; the header buttons keep their own. */
  @bind
  private press(event: KeyboardEvent): void {
    if (event.target !== event.currentTarget || !this.shown) return;
    const { listing, columns, rowHeight, path } = this.shown;
    const tabs = this.resolve(tabsToken);
    // The list of the folder being left takes no input.
    if (path !== tabs.current()?.history.current.path) return;
    const page = Math.max(1, Math.floor(this.state.height / rowHeight) - 1);
    const context = { listing, columns, page, tabs, app: this.resolve(appToken), typed: this.typed };
    if (viewKeys(event, context)) event.preventDefault();
  }
}
