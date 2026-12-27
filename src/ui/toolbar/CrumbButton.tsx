import { bind } from '@react-carburetor/core';
import type { MouseEvent } from 'react';
import { appToken } from '#src/stores/app/appToken.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';

export interface CrumbButtonProps {
  name: string;
  path: string;
  pane: number;
  first: boolean;
  last: boolean;
}

/** One folder of the trail; a click goes there, the right button opens its menu. */
export class CrumbButton extends AppComponent<CrumbButtonProps> {
  /** Draws the separator and the name. */
  render() {
    const { name, first, last } = this.props;
    return (
      <span className="crumb-item">
        {!first && <span aria-hidden="true" className="crumb-separator">›</span>}
        <button type="button" aria-current={last ? 'location' : undefined} className="crumb-button"
          onClick={this.open} onMouseDown={this.press} onContextMenu={this.menu}>
          <bdi className="crumb-name">{name}</bdi>
        </button>
      </span>
    );
  }

  /** The right button asks for the menu. */
  @bind
  private press(event: MouseEvent): void {
    if (event.button === 2) this.menu(event);
  }

  /** Opens the menu of this folder where the pointer is, or under the button from the keyboard. */
  @bind
  private menu(event: MouseEvent): void {
    event.preventDefault();
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX || box.left;
    const y = event.clientY || box.bottom;
    this.resolve(appToken).openMenu({ x, y, path: this.props.path, pane: this.props.pane });
  }

  /** Goes to the folder. */
  @bind
  private open(): void {
    this.resolve(tabsToken).visit(this.props.path);
  }
}
