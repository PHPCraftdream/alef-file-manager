import { bind } from '@react-carburetor/core';
import type { MouseEvent, PointerEvent } from 'react';
import { nativeWindow } from '#src/native/window.ts';
import { appToken } from '#src/stores/app/appToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { TabBar } from '#src/ui/tabs/TabBar.tsx';
import { WindowButtons } from './WindowButtons.tsx';

/** The top of the window: the tabs, and the title a window without a system frame needs. */
export class TitleBar extends AppComponent {
  /** The room left by the tabs drags the window; a system frame brings its own title. */
  render() {
    const state = this.useCarburetor(this.resolve(appToken)).window;
    const framed = !!state?.decorated;
    return (
      <header className="title-bar" dir="ltr">
        <img src="/logo-32x32.png" alt="" className="title-logo" />
        <TabBar />
        {!framed && (
          <button type="button" className="title-drag" aria-label={this.translate('moveWindow')}
            title={state?.title} onPointerDown={this.drag} onDoubleClick={this.toggle} onClick={this.press} />
        )}
        {!framed && <WindowButtons />}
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
