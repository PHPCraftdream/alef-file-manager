import { extensionOf } from '#src/logic/files/entries/extensionOf.ts';
import type { Entry, SortColumn } from '#src/logic/files/entries/types.ts';
import { formatDate } from '#src/logic/view/format/formatDate.ts';
import { formatSize } from '#src/logic/view/format/formatSize.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { FileIcon } from '#src/ui/common/FileIcon.tsx';
import { PathCell } from './PathCell.tsx';

/** The columns of one row of the table. */
export class TableCells extends AppComponent<{ entry: Entry; columns: readonly SortColumn[] }> {
  /** Draws the name and, of size, type and date, what there is room for. */
  render() {
    const { kind, name, hidden, size, modified } = this.props.entry;
    const { columns } = this.props;
    return (
      <>
        <span role="gridcell" className="name-cell">
          <FileIcon kind={kind} name={name} large={false} />
          <bdi className="file-name" data-hidden={hidden}>{name}</bdi>
        </span>
        {columns.includes('path') && <PathCell entry={this.props.entry} />}
        {columns.includes('size') && (
          <span role="gridcell" className="size-cell" dir="ltr">{kind === 'file' ? formatSize(size) : ''}</span>
        )}
        {columns.includes('type') && <span role="gridcell" className="kind-cell">{this.typeName()}</span>}
        {columns.includes('modified') && (
          <span role="gridcell" className="date-cell" dir="ltr">{formatDate(modified)}</span>
        )}
      </>
    );
  }

  /** What the type column says. */
  private typeName(): string {
    const { kind, name } = this.props.entry;
    if (kind === 'dir') return this.translate('folder');
    if (kind === 'symlink') return this.translate('link');
    if (kind === 'other') return this.translate('special');
    const extension = extensionOf(name);
    return extension ? this.translate('fileType', { ext: extension.toUpperCase() }) : this.translate('file');
  }
}
