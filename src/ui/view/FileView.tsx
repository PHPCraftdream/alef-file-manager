import { bind } from '@react-carburetor/core';
import { createRef, type KeyboardEvent, type ReactNode, type UIEvent } from 'react';
import type { SortColumn } from '#src/logic/files/entries/types.ts';
import { columnsFor } from '#src/logic/view/geometry/columnsFor.ts';
import { geometryOf } from '#src/logic/view/geometry/geometryOf.ts';
import type { ViewKind } from '#src/logic/view/geometry/types.ts';
import { rowPool } from '#src/logic/view/scroll/rowPool.ts';
import { Layout } from '#src/logic/view/layout/Layout.ts';
import type { Selection } from '#src/logic/view/selection/Selection.ts';
import { styleOf } from '#src/logic/view/style/styleOf.ts';
import { RESULTS } from '#src/search/results/resultsPane.ts';
import { appToken } from '#src/stores/app/appToken.ts';
import { listTokens } from '#src/search/results/listTokens.ts';
import type { Listed } from '#src/stores/folder/Listing.ts';
import type { Part } from '#src/stores/folder/types.ts';
import { paneOf } from '#src/stores/tabs/paneOf.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { Scrollbar } from '#src/ui/common/Scrollbar.tsx';
import { ColumnHeader } from './items/ColumnHeader.tsx';
import { FileItem, type FileItemProps } from './items/FileItem.tsx';
import { GroupHeading } from './items/GroupHeading.tsx';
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

/** The height of the heading of a period. */
const HEADING = 32;

const EMPTY: Record<Part, string> = { all: 'empty', dirs: 'noFolders', files: 'noFiles' };

const NOTHING: Picked = { selected: new Set<string>(), cursor: null };

/** The virtualised list of the folder of a pane, or of its folders or files alone, in the view of the pane. */
export class FileView extends AppComponent<{ pane: number; part: Part }, State> {
  private readonly grid = createRef<HTMLDivElement>();
  private readonly body = createRef<HTMLDivElement>();
  private readonly typed: Typed = { text: '', at: 0 };
  private shown: Shown | null = null;
  private drawn: Shown | null = null;
  private observer: ResizeObserver | null = null;
  state: State = { width: 800, height: 600, scrollbar: 0, scrollTop: 0 };

  /** Draws the header and the rows in view. */
  render() {
    const { pane, part } = this.props;
    const folder = this.useCarburetor(this.resolve(listTokens[pane]));
    const shown = paneOf(this.useCarburetor(this.resolve(tabsToken)), pane);
    const current = folder.path === shown?.history.current.path;
    const view: ViewKind = shown ? styleOf(shown, part).view : 'table';
    const selection = current && shown ? shown.selection : NOTHING;
    const { path, revision } = folder;
    const filter = shown?.filters[part];
    const listing = folder.listing.part(part).matching(filter);
    const layout = this.lay(listing, view);
    const cursor = listing.indexOf(selection.cursor);
    this.shown = { layout, listing, path, revision, filter, cursor: selection.cursor };
    return (
      <div ref={this.grid} role="grid" tabIndex={0} aria-multiselectable="true"
        aria-label={this.translate(part === 'dirs' ? 'folders' : 'files')}
        aria-busy={!current || folder.status === 'reading'} aria-rowcount={listing.rows.length + 1}
        aria-activedescendant={cursor >= 0 ? `row-${pane}-${part}-${cursor}` : undefined} className="file-grid"
        onKeyDown={this.press}>
        {view === 'table' && (
          <ColumnHeader pane={pane} part={part} scrollbar={this.state.scrollbar} columns={this.columns()} />
        )}
        {this.renderBox(layout, listing, this.renderItems(layout, listing, selection, view),
          current && folder.status === 'ready', listing === folder.listing.part(part) ? this.empty() : 'noMatches')}
      </div>
    );
  }

  /** The scrolled rows with their bar; a list read to the end says when it has nothing. */
  private renderBox(layout: Layout, listing: Listed, rows: ReactNode, read: boolean, empty: string) {
    const { scrollTop, height } = this.state;
    return (
      <div role="presentation" className="scroll-box">
        <div ref={this.body} role="rowgroup" className="grid-body" onScroll={this.scroll}>{rows}</div>
        {read && listing.rows.length === 0 && <p className="empty-note">{this.translate(empty)}</p>}
        <Scrollbar top={scrollTop} view={height} total={layout.total} onScroll={this.scrollTo} />
      </div>
    );
  }

  /** What a list with no rows says. */
  private empty(): string {
    return this.props.pane === RESULTS ? 'nothingFound' : EMPTY[this.props.part];
  }

  /** The columns there is room for. */
  private columns(): readonly SortColumn[] {
    return columnsFor(this.state.width, this.props.pane === RESULTS);
  }

  /** Where the entries of the list stand in the view. */
  private lay(listing: Listed, view: ViewKind): Layout {
    const { columns, rowHeight } = geometryOf(view, this.state.width);
    const headingHeight = listing.by === 'none' ? 0 : HEADING;
    return new Layout(listing.segments, { columns, rowHeight, headingHeight });
  }

  /** The canvas as tall as all rows, with the headings and the rows in view on it. */
  private renderItems(layout: Layout, listing: Listed, selection: Picked, view: ViewKind) {
    const { pane, part } = this.props;
    const { itemWidth, rowHeight } = geometryOf(view, this.state.width);
    const { scrollTop, height } = this.state;
    const { first, end, headings } = layout.slice(scrollTop, height);
    const items = [];
    const pool = rowPool(height, rowHeight, layout.columns);
    for (let index = first; index < end; index++) {
      const entry = listing.rows[index];
      const selected = selection.selected.has(entry.path);
      items.push(
        <FileItem key={index % pool} pane={pane} part={part} entry={entry} index={index} view={view}
          selected={selected} mark={markOf(selected, selection.cursor === entry.path)}
          left={layout.columnOf(index) * itemWidth} top={layout.topOf(index)} width={itemWidth}
          height={rowHeight} columns={this.columns()} />,
      );
    }
    return (
      <div role="presentation" className="grid-canvas" style={{ height: layout.total }}>
        {headings.map((heading) => (
          <GroupHeading key={heading.first} start={heading.start} by={listing.by} top={heading.top}
            height={HEADING} />
        ))}
        {items}
      </div>
    );
  }

  /** Takes the focus and follows the size of the list. */
  componentDidMount(): void {
    super.componentDidMount();
    // What a search finds comes up while its form is still in use.
    if (this.props.pane !== RESULTS && this.takesKeys()) this.grid.current?.focus();
    window.addEventListener('resize', this.measure);
    if (typeof ResizeObserver === 'function' && this.body.current) {
      this.observer = new ResizeObserver(this.measure);
      this.observer.observe(this.body.current);
    }
    this.settle();
  }

  /** Keeps the scroll right after every change. */
  componentDidUpdate(previous: { pane: number; part: Part }): void {
    super.componentDidUpdate(previous);
    this.settle();
    // The pane that had the focus is gone: the list that takes the commands now takes the keys too.
    if (document.activeElement === document.body && this.takesKeys()) this.grid.current?.focus();
  }

  /** Stops following the size. */
  componentWillUnmount(): void {
    super.componentWillUnmount();
    window.removeEventListener('resize', this.measure);
    this.observer?.disconnect();
  }

  /** Whether this list gets the keys when nothing else holds them: the first one of the focused pane. */
  private takesKeys(): boolean {
    return this.props.part !== 'files' && this.resolve(tabsToken).focused() === this.props.pane;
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
    const { listing, layout, path } = this.shown;
    const tabs = this.resolve(tabsToken);
    const shown = tabs.list();
    // The list of the folder being left takes no input.
    if (!shown || path !== shown.history.current.path) return;
    const { rowHeight } = geometryOf(styleOf(shown, this.props.part).view, this.state.width);
    const page = Math.max(1, Math.floor(this.state.height / rowHeight) - 1);
    const context = { listing, layout, page, tabs, app: this.resolve(appToken), typed: this.typed };
    if (viewKeys(event, context)) event.preventDefault();
  }
}
