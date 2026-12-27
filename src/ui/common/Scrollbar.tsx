import { AntiHookComponent, bind } from '@react-carburetor/core';
import type { PointerEvent } from 'react';
import { thumbOf } from '#src/logic/view/scroll/thumbOf.ts';

export interface ScrollbarProps {
  top: number;
  view: number;
  total: number;
  onScroll: (top: number) => void;
}

/** The bar Servo does not draw: a thumb that shows the place in a list and drags it. */
export class Scrollbar extends AntiHookComponent<ScrollbarProps> {
  private from: { y: number; top: number; ratio: number } | null = null;

  /** Draws the track and the thumb, or nothing when all is seen. */
  render() {
    const { top, view, total } = this.props;
    const thumb = thumbOf(top, view, total);
    if (!thumb) return null;
    return (
      // The keys scroll the list itself; the bar is for the pointer.
      /* oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- hidden from assistive tools */
      <div aria-hidden="true" className="scroll-track" onPointerDown={this.page}>
        <div className="scroll-thumb" style={{ top: thumb.offset, height: thumb.size }} onPointerDown={this.start}
          onPointerMove={this.move} onPointerUp={this.stop} />
      </div>
    );
  }

  /** A click beside the thumb moves one page towards it. */
  @bind
  private page(event: PointerEvent<HTMLDivElement>): void {
    const { top, view, total, onScroll } = this.props;
    const thumb = thumbOf(top, view, total);
    if (!thumb || event.button !== 0) return;
    const at = event.clientY - event.currentTarget.getBoundingClientRect().top;
    onScroll(top + (at < thumb.offset ? -view : view));
  }

  /** The drag of the thumb begins. */
  @bind
  private start(event: PointerEvent): void {
    const { top, view, total } = this.props;
    const thumb = thumbOf(top, view, total);
    if (!thumb || event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    this.from = { y: event.clientY, top, ratio: thumb.ratio };
  }

  /** The thumb is dragged. */
  @bind
  private move(event: PointerEvent): void {
    if (this.from) this.props.onScroll(this.from.top + (event.clientY - this.from.y) * this.from.ratio);
  }

  /** The drag ends. */
  @bind
  private stop(): void {
    this.from = null;
  }
}
