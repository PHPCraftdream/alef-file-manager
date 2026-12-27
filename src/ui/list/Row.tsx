import { memo, type MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { extensionOf, type Entry } from '../../logic/entries';
import { formatDate, formatSize } from '../../logic/format';
import { iconKey } from '../../logic/icons';
import FileIcon from './FileIcon';

interface Props {
  entry: Entry;
  index: number;
  top: number;
  selected: boolean;
  cursor: boolean;
  onPick: (index: number, event: MouseEvent) => void;
  onOpen: (entry: Entry) => void;
}

function Row({ entry, index, top, selected, cursor, onPick, onOpen }: Props) {
  const { t } = useTranslation();
  const extension = entry.kind === 'file' ? extensionOf(entry.name) : '';
  const type = entry.kind === 'dir' ? t('folder')
    : entry.kind === 'symlink' ? t('link')
    : entry.kind === 'other' ? t('special')
    : extension ? t('fileType', { ext: extension.toUpperCase() }) : t('file');

  return (
    // The grid holds the focus and handles the keys for its rows.
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus
    <div role="row" id={`row-${index}`} aria-rowindex={index + 2} aria-selected={selected}
      className={`row ${cursor ? 'row-cursor' : ''} ${entry.hidden ? 'text-[#a3bac9]' : ''}`}
      style={{ top }} onClick={event => onPick(index, event)} onDoubleClick={() => onOpen(entry)}>
      <span role="gridcell" className="cell-name">
        <FileIcon icon={iconKey(entry)} />
        <span dir="auto" className="isolate-text truncate">{entry.name}</span>
      </span>
      <span role="gridcell" className="cell-size" dir="ltr">{entry.kind === 'file' ? formatSize(entry.size) : ''}</span>
      <span role="gridcell" className="cell-type">{type}</span>
      <span role="gridcell" className="cell-modified" dir="ltr">{formatDate(entry.modified)}</span>
    </div>
  );
}

export default memo(Row);
