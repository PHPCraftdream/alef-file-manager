import { bind } from '@react-carburetor/core';
import type { MouseEvent } from 'react';
import type { Entry } from '#src/logic/files/entries/types.ts';
import { parentOf } from '#src/logic/files/paths/parentOf.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { Glyph } from '#src/ui/common/Glyph.tsx';

/** Where a hit lies, with its matching line, and the way to its folder. */
export class PathCell extends AppComponent<{ entry: Entry }> {
  /** Draws the button and the folder. */
  render() {
    const { path, found } = this.props.entry;
    const { line, text } = found ?? {};
    const folder = parentOf(path) ?? path;
    const label = this.translate('showInFolder');
    return (
      <span role="gridcell" className="path-cell">
        <button type="button" tabIndex={-1} aria-label={label} title={label} className="reveal-button"
          onClick={this.reveal} onDoubleClick={this.keep}>
          <Glyph icon="folder" />
        </button>
        <bdi className={line === undefined ? 'found-path' : 'found-place'} dir="ltr">{folder}</bdi>
        {line !== undefined && <bdi className="found-line">{`${line}: ${text}`}</bdi>}
      </span>
    );
  }

  /** Shows the folder of the hit in a tab, with the cursor on it. */
  @bind
  private reveal(event: MouseEvent): void {
    event.stopPropagation();
    const { path } = this.props.entry;
    const folder = parentOf(path);
    if (folder !== null) this.resolve(tabsToken).visit(folder, path);
  }

  /** A double click on the button does not open the row. */
  @bind
  private keep(event: MouseEvent): void {
    event.stopPropagation();
  }
}
