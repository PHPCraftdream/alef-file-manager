import { bind } from '@react-carburetor/core';
import type { MouseEvent } from 'react';
import { nameOf } from '#src/logic/files/paths/nameOf.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { Glyph } from '#src/ui/common/Glyph.tsx';

/** The folder a pane shows. */
function folderOf(pane: { readonly history: { readonly current: { readonly path: string } } }): string {
  return pane.history.current.path;
}

/** One tab: the names of its folders and the way to close it. */
export class TabItem extends AppComponent<{ id: string }> {
  /** Draws the tab. */
  render() {
    const { tabs, active, order } = this.useCarburetor(this.resolve(tabsToken));
    const { id } = this.props;
    const paths = tabs[id]?.panes.map(folderOf) ?? [];
    const chosen = active === id;
    return (
      <div role="presentation" className="tab-item" data-active={chosen} onAuxClick={this.middle}>
        {chosen && <span aria-hidden="true" className="tab-mark" />}
        <Glyph icon="folder" />
        <button type="button" role="tab" aria-selected={chosen} title={paths.join('\n')} className="tab-title"
          onClick={this.activate}>
          <bdi className="tab-name">{paths.map(nameOf).join(' | ')}</bdi>
        </button>
        {order.length > 1 && (
          <button type="button" className="tab-close" aria-label={this.translate('closeTab')} onClick={this.close}>
            <Glyph icon="close" />
          </button>
        )}
      </div>
    );
  }

  /** Shows this tab. */
  @bind
  private activate(): void {
    this.resolve(tabsToken).activate(this.props.id);
  }

  /** Closes this tab. */
  @bind
  private close(): void {
    this.resolve(tabsToken).close(this.props.id);
  }

  /** The middle button closes, as in a browser. */
  @bind
  private middle(event: MouseEvent): void {
    if (event.button === 1) this.close();
  }
}
