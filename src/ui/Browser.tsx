import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Language } from '../i18n';
import { nextSort, visibleEntries, type Entry, type Sort } from '../logic/entries';
import { summarize } from '../logic/format';
import { goBack, goForward, startHistory, visit, type History } from '../logic/history';
import { expandHome, isWithin, parentOf } from '../logic/paths';
import { emptySelection, type Selection } from '../logic/list/selection';
import { errorCode, leadsToFolder, normalizePath, openFile } from '../native/files';
import { savePreference } from '../native/prefs';
import Sidebar from './chrome/Sidebar';
import StatusBar from './chrome/StatusBar';
import Toolbar from './chrome/Toolbar';
import ErrorPanel from './list/ErrorPanel';
import FileList from './list/FileList';
import { useClipboard } from './state/useClipboard';
import { useFolder } from './state/useFolder';
import { usePlaces } from './state/usePlaces';

interface Props {
  root: string;
  initialShowHidden: boolean;
  onLanguage: (language: Language) => void;
  onError: (error: unknown) => void;
}

export default function Browser({ root, initialShowHidden, onLanguage, onError }: Props) {
  const { t } = useTranslation();
  const [history, setHistory] = useState<History>(() => startHistory(root));
  const [sort, setSort] = useState<Sort>({ column: 'name', descending: false });
  const [showHidden, setShowHidden] = useState(initialShowHidden);
  const [held, setHeld] = useState<{ folder: string; selection: Selection }>({ folder: '', selection: emptySelection });
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState('');
  const list = useRef<HTMLDivElement>(null);

  const target = history.current.path;
  const { folder, watching, refresh } = useFolder(target);
  const current = folder.path === target;
  const selection = held.folder === folder.path ? held.selection : emptySelection;
  const rows = useMemo(() => visibleEntries(folder.entries, showHidden, sort), [folder.entries, showHidden, sort]);
  const summary = useMemo(() => summarize(rows, selection.selected), [rows, selection.selected]);

  const onSelection = useCallback((change: (selection: Selection) => Selection) => {
    setHeld(last => ({
      folder: folder.path,
      selection: change(last.folder === folder.path ? last.selection : emptySelection),
    }));
  }, [folder.path]);

  const move = useCallback((change: (history: History) => History) => {
    const next = change(history);
    if (next === history) return;
    const { path, focus } = next.current;
    setHistory(next);
    // The entry to come back to is found by its path, whichever batch brings it.
    setHeld({
      folder: path,
      selection: focus === null ? emptySelection : { selected: new Set([focus]), cursor: focus, anchor: focus },
    });
    setNotice('');
    setEditing(false);
    list.current?.focus();
  }, [history]);

  const cursor = current ? selection.cursor : null;
  const open = useCallback((path: string) => move(last => visit(last, path, cursor)), [move, cursor]);
  const back = history.back.length ? () => move(last => goBack(last, cursor)) : null;
  const forward = history.forward.length ? () => move(last => goForward(last, cursor)) : null;
  const parent = parentOf(target);
  const up = parent === null ? null : () => move(last => visit(last, parent, cursor, target));

  const { places, volumes, refreshVolumes } = usePlaces(useCallback((removed: string) => {
    if (isWithin(target, removed)) refresh();
  }, [target, refresh]));
  const home = places.find(place => place.id === 'home')?.path ?? root;

  const refreshAll = () => {
    refresh();
    refreshVolumes();
  };

  const { transfer, put, pasteInto, cancel } = useClipboard(refreshAll, code => setNotice(t('transferFailed', { code })));
  const ready = current && folder.status === 'ready';
  const chosen = () => rows.filter(row => selection.selected.has(row.path)).map(row => row.path);

  const openEntry = useCallback((entry: Entry) => {
    setNotice('');
    if (entry.kind === 'dir') {
      open(entry.path);
      return;
    }
    void (async () => {
      if (entry.kind !== 'file' && await leadsToFolder(entry.path)) open(entry.path);
      else await openFile(entry.path);
    })().catch(failure => {
      const code = errorCode(failure);
      setNotice(code === 'PERMISSION_DENIED' ? t('openDenied') : t('openFailed', { code }));
    });
  }, [open, t]);

  const typePath = (text: string) => {
    setEditing(false);
    const expanded = expandHome(text, home);
    if (expanded) void normalizePath(expanded).then(open).catch(onError);
    list.current?.focus();
  };

  const toggleHidden = (show: boolean) => {
    setShowHidden(show);
    void savePreference('showHidden', show).catch(onError);
  };

  useEffect(() => { list.current?.focus(); }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const typing = event.target instanceof HTMLInputElement;
      let action: (() => void) | null | undefined;
      if (event.altKey) {
        action = event.key === 'ArrowLeft' ? back : event.key === 'ArrowRight' ? forward
          : event.key === 'ArrowUp' ? up : undefined;
      } else if (event.key === 'F5') action = refreshAll;
      else if ((event.ctrlKey || event.metaKey) && !typing && ready && event.code === 'KeyC') action = () => put(chosen(), 'copy');
      else if ((event.ctrlKey || event.metaKey) && !typing && ready && event.code === 'KeyX') action = () => put(chosen(), 'cut');
      else if ((event.ctrlKey || event.metaKey) && !typing && ready && event.code === 'KeyV') action = () => void pasteInto(folder.path);
      else if ((event.ctrlKey || event.metaKey) && event.code === 'KeyL') action = () => setEditing(true);
      else if (event.key === 'Backspace' && !typing) action = up;
      if (action === undefined) return;
      event.preventDefault();
      action?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const failed = current && folder.status === 'error';

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Toolbar path={target} editing={editing} onEditing={setEditing} onBack={back} onForward={forward} onUp={up}
        onRefresh={refreshAll} onPath={typePath} onCrumb={open} showHidden={showHidden} onShowHidden={toggleHidden} />
      {notice && (
        <div role="alert" className="flex items-center gap-3 px-3 py-1 text-[#ffb4a7]">
          <span>{notice}</span>
          <button type="button" className="underline" onClick={() => setNotice('')}>{t('dismiss')}</button>
        </div>
      )}
      <div className="flex min-h-0 flex-1">
        <Sidebar current={target} places={places} volumes={volumes} onOpen={open} onLanguage={onLanguage} />
        <main className="relative flex min-w-0 flex-1 flex-col">
          {/* The grid stays mounted so that focus and size survive an error. */}
          <div className={failed ? 'hidden' : 'flex min-h-0 flex-1 flex-col'}>
            <FileList listRef={list} folder={folder.path} revision={folder.revision} busy={!current || folder.status === 'reading'}
              rows={rows} sort={sort} selection={selection} onSort={column => setSort(last => nextSort(last, column))}
              onSelection={current ? onSelection : ignore} onOpen={openEntry} />
          </div>
          {failed && (
            <ErrorPanel code={folder.error} onBack={back} onUp={up} onHome={() => open(home)} onRetry={refreshAll} />
          )}
          {current && folder.status === 'ready' && rows.length === 0 && (
            <p className="absolute inset-x-0 top-16 text-center text-[#a3bac9]">{t('empty')}</p>
          )}
        </main>
      </div>
      <StatusBar count={failed ? 0 : rows.length} selection={summary} watching={watching}
        reading={!current || folder.status === 'reading'} transfer={transfer} onCancel={cancel} />
    </div>
  );
}

// The list of the folder being left takes no input.
function ignore(): void {}
