import { useTranslation } from 'react-i18next';
import { formatSize } from '../../logic/format';
import type { Transfer } from '../state/useClipboard';

interface Props {
  count: number;
  selection: { count: number; files: number; size: number };
  reading: boolean;
  watching: boolean;
  transfer: Transfer | null;
  onCancel: () => void;
}

export default function StatusBar({ count, selection, reading, watching, transfer, onCancel }: Props) {
  const { t } = useTranslation();
  return (
    <footer className="flex shrink-0 justify-between gap-4 border-t border-[#294455] bg-[#172d3c] px-3 py-1 text-xs text-[#a3bac9]">
      <output className="flex gap-4">
        <span>{t('items', { count })}</span>
        {selection.count > 0 && <span>{t('selected', { count: selection.count })}</span>}
        {selection.files > 0 && <span dir="ltr">{formatSize(selection.size)}</span>}
        {reading && <span>{t('loading')}</span>}
        {!watching && <span>{t('noWatch')}</span>}
      </output>
      {transfer && (
        <div className="flex min-w-0 gap-3">
          <output className="truncate">
            {t(transfer.operation === 'cut' ? 'moving' : 'copying', { name: transfer.name, index: transfer.index + 1, total: transfer.total })}
            {transfer.percent !== null && <span dir="ltr"> {transfer.percent}%</span>}
          </output>
          <button type="button" className="underline" onClick={onCancel}>{t('cancel')}</button>
        </div>
      )}
    </footer>
  );
}
