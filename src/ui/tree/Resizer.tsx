import { bind } from '@react-carburetor/core';
import type { KeyboardEvent, PointerEvent } from 'react';
import { settingsToken } from '#src/stores/settings/settingsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';

const NARROWEST = 160;
const WIDEST = 480;

/** The edge of the side panel that is dragged to change its width. */
export class Resizer extends AppComponent {
  private from: { x: number; width: number } | null = null;

  /** Draws the edge. */
  render() {
    const { sidebarWidth } = this.useCarburetor(this.resolve(settingsToken));
    return (
      // A separator that can be moved takes the pointer and the keys.
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- a resizer is a widget
      <div role="separator" aria-orientation="vertical" tabIndex={0} aria-label={this.translate('resizeSidebar')}
        aria-valuenow={sidebarWidth} aria-valuemin={NARROWEST} aria-valuemax={WIDEST} className="panel-resizer"
        onPointerDown={this.start} onPointerMove={this.move} onPointerUp={this.stop} onKeyDown={this.press} />
    );
  }

  /** Changes the width, within bounds; a right-to-left panel grows the other way. */
  private widen(width: number, by: number): void {
    const signed = document.documentElement.dir === 'rtl' ? -by : by;
    const next = Math.min(WIDEST, Math.max(NARROWEST, width + signed));
    this.resolve(settingsToken).change('sidebarWidth', next);
  }

  /** The drag begins. */
  @bind
  private start(event: PointerEvent): void {
    event.currentTarget.setPointerCapture(event.pointerId);
    this.from = { x: event.clientX, width: this.resolve(settingsToken).getData().sidebarWidth };
  }

  /** The pointer moves. */
  @bind
  private move(event: PointerEvent): void {
    if (this.from) this.widen(this.from.width, event.clientX - this.from.x);
  }

  /** The drag ends. */
  @bind
  private stop(): void {
    this.from = null;
  }

  /** The arrows resize too. */
  @bind
  private press(event: KeyboardEvent): void {
    const step = event.key === 'ArrowRight' ? 16 : event.key === 'ArrowLeft' ? -16 : 0;
    if (!step) return;
    event.preventDefault();
    event.stopPropagation();
    this.widen(this.resolve(settingsToken).getData().sidebarWidth, step);
  }
}
