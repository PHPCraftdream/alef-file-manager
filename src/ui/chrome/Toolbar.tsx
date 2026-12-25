import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { crumbs } from '../../logic/paths';

interface Props {
  path: string;
  editing: boolean;
  onEditing: (editing: boolean) => void;
  onBack: (() => void) | null;
  onForward: (() => void) | null;
  onUp: (() => void) | null;
  onRefresh: () => void;
  onPath: (text: string) => void;
  onCrumb: (path: string) => void;
  showHidden: boolean;
  onShowHidden: (show: boolean) => void;
}

const ICONS = {
  back: 'M10 3 5 8l5 5',
  forward: 'M6 3l5 5-5 5',
  up: 'M3 9l5-5 5 5M8 4v9',
  refresh: 'M13 8a5 5 0 1 1-1.6-3.7M12 1.5v3.2H8.8',
};

function Action({ icon, label, onClick }: { icon: keyof typeof ICONS; label: string; onClick: (() => void) | null }) {
  return (
    <button type="button" aria-label={label} title={label} disabled={!onClick} onClick={onClick ?? undefined}
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md hover:bg-[#294455]">
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"
        className={icon === 'back' || icon === 'forward' ? 'mirror' : undefined}>
        <path d={ICONS[icon]} fill="none" stroke="#e8f2f7" strokeWidth="1.5" />
      </svg>
    </button>
  );
}

function PathField({ path, onPath, onClose }: { path: string; onPath: (text: string) => void; onClose: () => void }) {
  const { t } = useTranslation();
  const input = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(path);
  useEffect(() => input.current?.select(), []);
  return (
    <input ref={input} type="text" dir="auto" aria-label={t('location')} value={text}
      className="h-8 min-w-0 flex-1 rounded-md border border-[#294455] bg-[#11202b] px-2"
      onChange={event => setText(event.target.value)} onBlur={onClose}
      onKeyDown={event => {
        if (event.key === 'Enter') onPath(text);
        else if (event.key === 'Escape') onClose();
      }} />
  );
}

export default function Toolbar(props: Props) {
  const { t } = useTranslation();
  const trail = useRef<HTMLElement>(null);
  // A long path shows its end.
  useEffect(() => {
    const element = trail.current;
    if (element && props.path && !props.editing) element.scrollLeft = element.scrollWidth;
  }, [props.path, props.editing]);

  return (
    <div className="flex shrink-0 items-center gap-1 border-b border-[#294455] bg-[#172d3c] px-2 py-1">
      <Action icon="back" label={t('back')} onClick={props.onBack} />
      <Action icon="forward" label={t('forward')} onClick={props.onForward} />
      <Action icon="up" label={t('up')} onClick={props.onUp} />
      <Action icon="refresh" label={t('refresh')} onClick={props.onRefresh} />
      {props.editing ? (
        <PathField path={props.path} onPath={props.onPath} onClose={() => props.onEditing(false)} />
      ) : (
        <>
          <nav ref={trail} aria-label={t('location')} dir="ltr"
            className="flex h-8 min-w-0 flex-1 items-center overflow-hidden whitespace-nowrap">
            {crumbs(props.path).map((crumb, index, all) => (
              <span key={crumb.path} className="flex shrink-0 items-center">
                {index > 0 && <span aria-hidden="true" className="px-1 text-[#a3bac9]">›</span>}
                <button type="button" aria-current={index === all.length - 1 ? 'location' : undefined}
                  className="isolate-text rounded px-1 py-1 hover:bg-[#294455]" dir="auto"
                  onClick={() => props.onCrumb(crumb.path)}>{crumb.name}</button>
              </span>
            ))}
          </nav>
          <button type="button" className="shrink-0 rounded-md px-2 py-1 hover:bg-[#294455]"
            onClick={() => props.onEditing(true)}>{t('editPath')}</button>
        </>
      )}
      <button type="button" aria-pressed={props.showHidden} onClick={() => props.onShowHidden(!props.showHidden)}
        className={`shrink-0 rounded-md border border-[#294455] px-2 py-1 ${props.showHidden ? 'bg-[#2a5670]' : ''}`}>
        {t('showHidden')}
      </button>
    </div>
  );
}
