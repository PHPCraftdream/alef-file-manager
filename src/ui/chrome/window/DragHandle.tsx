import { bind } from '@react-carburetor/core';
import type { MouseEvent, PointerEvent } from 'react';
import { nativeWindow } from '#src/native/window.ts';
import { appToken } from '#src/stores/app/appToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';

/** A free piece of the top of the window: it drags the window and, clicked twice, maximizes it. */
export class DragHandle extends AppComponent<{ label?: string }> {
  /** Draws the handle with the words it carries, if any. */
  render() {
    const { window: state } = this.useCarburetor(this.resolve(appToken));
    return (
      <button type="button" className="title-drag" aria-label={this.translate('moveWindow')} title={state?.title}
        onPointerDown={this.drag} onDoubleClick={this.toggle} onClick={this.press}>
        {this.props.label}
      </button>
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

  /** The keyboard presses the handle to maximize; the pointer only drags it. */
  @bind
  private press(event: MouseEvent): void {
    if (event.detail === 0) this.toggle();
  }
}
