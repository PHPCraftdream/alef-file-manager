import { bind } from '@react-carburetor/core';
import { parentOf } from '#src/logic/files/paths/parentOf.ts';
import { formatDate } from '#src/logic/view/format/formatDate.ts';
import { formatSize } from '#src/logic/view/format/formatSize.ts';
import { appToken } from '#src/stores/app/appToken.ts';
import { openEntry } from '#src/stores/app/openEntry.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { FileIcon } from '#src/ui/common/FileIcon.tsx';
import { IconButton } from '#src/ui/common/IconButton.tsx';
import type { Hit } from '#src/search/types.ts';

export interface ResultRowProps {
  hit: Hit;
  top: number;
  height: number;
}

/** One hit: the name over its folder or over the matching line, and the way to its folder. */
export class ResultRow extends AppComponent<ResultRowProps> {
  /** Draws the hit where the list puts it. */
  render() {
    const { hit, top, height } = this.props;
    const { name, path, kind, size, modified } = hit.entry;
    const folder = parentOf(path) ?? path;
    return (
      <li className="result-row" style={{ insetInlineStart: 0, width: '100%', top, height }}>
        <button type="button" className="result-open" title={path} onClick={this.open}>
          <FileIcon kind={kind} name={name} large={false} />
          <span className="result-text">
            <bdi className="file-name">{name}</bdi>
            <bdi className="result-where" dir="ltr">
              {hit.line === undefined ? folder : `${folder} · ${hit.line}: ${hit.text}`}
            </bdi>
          </span>
        </button>
        <span className="size-cell" dir="ltr">{kind === 'file' ? formatSize(size) : ''}</span>
        <span className="date-cell" dir="ltr">{formatDate(modified)}</span>
        <IconButton icon="folder" label={this.translate('showInFolder')} onClick={this.reveal} />
      </li>
    );
  }

  /** Opens what was found. */
  @bind
  private open(): void {
    void openEntry(this.props.hit.entry, { tabs: this.resolve(tabsToken), app: this.resolve(appToken) });
  }

  /** Shows the folder of the hit in a tab, with the cursor on it. */
  @bind
  private reveal(): void {
    const { path } = this.props.hit.entry;
    const folder = parentOf(path);
    if (folder !== null) this.resolve(tabsToken).visit(folder, path);
  }
}
