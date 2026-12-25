import { useTranslation } from 'react-i18next';
import { formatSize } from '../../logic/format';

interface Props {
  count: number;
  selection: { count: number; files: number; size: number };
  reading: boolean;
  watching: boolean;
}

export default function StatusBar({ count, selection, reading, watching }: Props) {
  const { t } = useTranslation();
  return (
    <footer className="shrink-0 gap-4 border-t border-[#294455] bg-[#172d3c] px-3 py-1 text-xs text-[#a3bac9]">
      <output className="flex gap-4">
        <span>{t('items', { count })}</span>
        {selection.count > 0 && <span>{t('selected', { count: selection.count })}</span>}
        {selection.files > 0 && <span dir="ltr">{formatSize(selection.size)}</span>}
        {reading && <span>{t('loading')}</span>}
        {!watching && <span>{t('noWatch')}</span>}
      </output>
    </footer>
  );
}
