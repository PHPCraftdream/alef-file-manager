import { useTranslation } from 'react-i18next';
import i18n, { languages, type Language } from '../../i18n';
import { formatSize } from '../../logic/format';
import type { KnownPlace, Volume } from '../../native/files';

interface Props {
  current: string;
  places: readonly KnownPlace[];
  volumes: readonly Volume[];
  onOpen: (path: string) => void;
  onLanguage: (language: Language) => void;
}

const item = (active: boolean) =>
  `block w-full rounded-md px-2 py-1 text-start hover:bg-[#294455] ${active ? 'bg-[#2a5670]' : ''}`;

export default function Sidebar({ current, places, volumes, onOpen, onLanguage }: Props) {
  const { t } = useTranslation();
  return (
    <aside className="flex w-52 shrink-0 flex-col overflow-y-auto border-e border-[#294455] bg-[#172d3c] p-2">
      <nav aria-label={t('places')}>
        {places.map(place => (
          <button key={place.id} type="button" className={item(current === place.path)}
            aria-current={current === place.path ? 'page' : undefined} onClick={() => onOpen(place.path)}>
            {t(place.id)}
          </button>
        ))}
      </nav>
      <nav aria-label={t('disks')} className="mt-3 border-t border-[#294455] pt-2">
        <p className="px-2 pb-1 text-xs text-[#a3bac9]">{t('disks')}</p>
        {volumes.map(volume => (
          <button key={volume.root} type="button" className={item(current === volume.root)}
            onClick={() => onOpen(volume.root)}>
            <span dir="auto" className="isolate-text block truncate">
              {volume.label ? `${volume.label} (${volume.root})` : volume.root}
            </span>
            {volume.free !== undefined && volume.total !== undefined && (
              <span className="block text-xs text-[#a3bac9]">
                {t('freeSpace', { free: `\u2066${formatSize(volume.free)}\u2069`, total: `\u2066${formatSize(volume.total)}\u2069` })}
              </span>
            )}
          </button>
        ))}
      </nav>
      <fieldset aria-label={t('language')} className="mt-auto flex flex-wrap gap-1 pt-3">
        {languages.map(language => (
          <button key={language.code} type="button" lang={language.code}
            aria-pressed={i18n.resolvedLanguage === language.code} onClick={() => onLanguage(language.code)}
            className={`rounded-md border border-[#294455] px-2 py-1 text-xs ${i18n.resolvedLanguage === language.code ? 'bg-[#2a5670]' : ''}`}>
            {language.name}
          </button>
        ))}
      </fieldset>
    </aside>
  );
}
