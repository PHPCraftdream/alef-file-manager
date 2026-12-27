import { bind } from '@react-carburetor/core';
import type { MouseEvent, PointerEvent } from 'react';
import { nativeWindow } from '#src/native/window.ts';
import { appToken } from '#src/stores/app/appToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { WindowButtons } from './WindowButtons.tsx';

/** The title of a window the system draws no frame for. */
export class TitleBar extends AppComponent {
  /** Draws the bar unless the system has its own. */
  render() {
    const state = this.useCarburetor(this.resolve(appToken)).window;
    if (state?.decorated) return null;
    return (
      <header className="title-bar" dir="ltr">
        <button type="button" className="title-drag" aria-label={this.translate('moveWindow')}
          onPointerDown={this.drag} onDoubleClick={this.toggle} onClick={this.press}>
          <img src="/logo-32x32.png" alt="" className="title-logo" />
          <span className="title-text">{state?.title ?? 'Alef File Manager'}</span>
        </button>
        <WindowButtons />
      </header>
    );
  }

  /** Moves the window with the pointer. */
  @bind
  private drag(event: PointerEvent): void {
    if (event.button !== 0) return;
    event.preventDefault();
    void nativeWindow.startDrag().catch(this.resolve(appToken).fail);
  }

  /** Maximizes and restores. */
  @bind
  private toggle(): void {
    void nativeWindow.toggleMaximize().catch(this.resolve(appToken).fail);
  }

  /** The keyboard presses the title to maximize; the pointer only drags it. */
  @bind
  private press(event: MouseEvent): void {
    if (event.detail === 0) this.toggle();
  }

}
