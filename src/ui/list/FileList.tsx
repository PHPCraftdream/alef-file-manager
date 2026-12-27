import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import type { Entry, Sort, SortColumn } from '../../logic/entries';
import { anchorScroll, revealScroll, virtualRange } from '../../logic/list/range';
import { emptySelection, modeOf, moveIndex, select, selectAll, typeAhead, type Selection } from '../../logic/list/selection';
import Row from './Row';

const ROW = 28;
const COLUMNS: readonly SortColumn[] = ['name', 'size', 'type', 'modified'];

interface Props {
  listRef: RefObject<HTMLDivElement | null>;
  folder: string;
  revision: number;
  busy: boolean;
  rows: readonly Entry[];
  sort: Sort;
  selection: Selection;
  onSort: (column: SortColumn) => void;
  onSelection: (change: (selection: Selection) => Selection) => void;
  onOpen: (entry: Entry) => void;
}

export default function FileList({ listRef, folder, revision, busy, rows, sort, selection, onSort, onSelection, onOpen }: Props) {
  const { t } = useTranslation();
  const body = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [view, setView] = useState({ height: 600, scrollbar: 0 });
  const typed = useRef({ text: '', at: 0 });
  const previous = useRef({ folder, revision, rows });

  const measure = useCallback(() => {
    const element = body.current;
    if (!element) return;
    const height = element.clientHeight;
    const scrollbar = element.offsetWidth - element.clientWidth;
    setView(last => (last.height === height && last.scrollbar === scrollbar ? last : { height, scrollbar }));
  }, []);

  useEffect(() => {
    window.addEventListener('resize', measure);
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    if (body.current) observer?.observe(body.current);
    return () => { window.removeEventListener('resize', measure); observer?.disconnect(); };
  }, [measure]);
  // The scrollbar comes and goes with the number of rows.
  useLayoutEffect(measure, [measure, rows.length]);

  useLayoutEffect(() => {
    const element = body.current;
    const last = previous.current;
    previous.current = { folder, revision, rows };
    if (!element) return;
    if (last.folder !== folder) element.scrollTop = 0;
    else if (last.revision !== revision) element.scrollTop = anchorScroll(last.rows, rows, element.scrollTop, ROW);
    else return;
    setScrollTop(element.scrollTop);
  }, [folder, revision, rows]);

  const cursorIndex = selection.cursor === null ? -1 : rows.findIndex(row => row.path === selection.cursor);
  const hasCursor = cursorIndex >= 0;
  const latest = useRef({ rows, cursorIndex, height: view.height });
  useLayoutEffect(() => { latest.current = { rows, cursorIndex, height: view.height }; });

  // Only a moved cursor scrolls the list; updates of the folder do not.
  useLayoutEffect(() => {
    const element = body.current;
    const { cursorIndex: index, height } = latest.current;
    if (!element || selection.cursor === null || !hasCursor) return;
    element.scrollTop = revealScroll(index, element.scrollTop, height, ROW);
    setScrollTop(element.scrollTop);
  }, [selection.cursor, hasCursor]);

  const pick = useCallback((index: number, event: MouseEvent) => {
    listRef.current?.focus();
    const mode = modeOf(event);
    onSelection(current => select(current, latest.current.rows, index, mode));
  }, [listRef, onSelection]);

  const onKeyDown = (event: KeyboardEvent) => {
    // The header buttons keep their own keys.
    if (event.altKey || event.target !== event.currentTarget) return;
    const control = event.ctrlKey || event.metaKey;
    const page = Math.max(1, Math.floor(view.height / ROW) - 1);
    const target = moveIndex(event.key, cursorIndex, rows.length, page);
    if (target !== null) {
      const mode = event.shiftKey ? modeOf(event) : control ? 'cursor' : 'single';
      onSelection(current => select(current, rows, target, mode));
    } else if (event.key === 'Enter') {
      if (cursorIndex >= 0) onOpen(rows[cursorIndex]);
    } else if (event.key === 'Escape') {
      onSelection(current => ({ ...emptySelection, cursor: current.cursor }));
    } else if (control && event.code === 'KeyA') {
      onSelection(current => selectAll(current, rows));
    } else if (control && event.key === ' ') {
      onSelection(current => select(current, rows, cursorIndex, 'toggle'));
    } else if (!control && event.key.length === 1) {
      const now = Date.now();
      const text = now - typed.current.at > 700 ? event.key : typed.current.text + event.key;
      typed.current = { text, at: now };
      const found = typeAhead(rows, cursorIndex, text);
      if (found !== null) onSelection(current => select(current, rows, found, 'single'));
    } else {
      return;
    }
    event.preventDefault();
  };

  const { first, end } = virtualRange(scrollTop, view.height, ROW, rows.length);

  return (
    <div ref={listRef} role="grid" tabIndex={0} aria-label={t('files')} aria-multiselectable="true" aria-busy={busy}
      aria-rowcount={rows.length + 1} aria-activedescendant={cursorIndex >= first && cursorIndex < end ? `row-${cursorIndex}` : undefined}
      className="grid-root flex min-h-0 flex-1 flex-col" onKeyDown={onKeyDown}>
      <div role="rowgroup" className="border-b border-[#294455] text-[#a3bac9]" style={{ paddingInlineEnd: view.scrollbar }}>
        <div role="row" aria-rowindex={1} className="flex">
          {COLUMNS.map(column => (
            <span key={column} role="columnheader" className={`cell-${column}`}
              aria-sort={sort.column !== column ? 'none' : sort.descending ? 'descending' : 'ascending'}>
              <button type="button" className="w-full truncate py-1 text-start" onClick={() => onSort(column)}>
                {t(column)}{sort.column === column && <span aria-hidden="true">{sort.descending ? ' ▼' : ' ▲'}</span>}
              </button>
            </span>
          ))}
        </div>
      </div>
      <div ref={body} role="rowgroup" className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden"
        onScroll={event => setScrollTop(event.currentTarget.scrollTop)}>
        <div role="presentation" className="relative" style={{ height: rows.length * ROW }}>
          {rows.slice(first, end).map((entry, offset) => (
            <Row key={entry.path} entry={entry} index={first + offset} top={(first + offset) * ROW}
              selected={selection.selected.has(entry.path)} cursor={first + offset === cursorIndex}
              onPick={pick} onOpen={onOpen} />
          ))}
        </div>
      </div>
    </div>
  );
}
