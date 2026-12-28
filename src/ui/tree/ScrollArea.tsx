import { AntiHookComponent, bind } from '@react-carburetor/core';
import { createRef, type ReactNode } from 'react';
import { Scrollbar } from '#src/ui/common/Scrollbar.tsx';

interface State {
  top: number;
  view: number;
  total: number;
}

/** A scrolled area with its bar; it follows the content as that grows and shrinks. */
export class ScrollArea extends AntiHookComponent<{ children: ReactNode }, State> {
  private readonly body = createRef<HTMLDivElement>();
  private observer: MutationObserver | null = null;
  state: State = { top: 0, view: 0, total: 0 };

  /** Draws the content and the bar. */
  render() {
    const { top, view, total } = this.state;
    return (
      <div className="scroll-box">
        <div ref={this.body} className="side-scroll" onScroll={this.measure}>{this.props.children}</div>
        <Scrollbar top={top} view={view} total={total} onScroll={this.scrollTo} flush />
      </div>
    );
  }

  /** Watches what is inside and the size of the window. */
  componentDidMount(): void {
    super.componentDidMount();
    window.addEventListener('resize', this.measure);
    if (this.body.current) {
      this.observer = new MutationObserver(this.measure);
      this.observer.observe(this.body.current, { childList: true, subtree: true });
    }
    this.measure();
  }

  /** Other content has another height. */
  componentDidUpdate(previous: { children: ReactNode }): void {
    super.componentDidUpdate(previous);
    this.measure();
  }

  /** Stops watching. */
  componentWillUnmount(): void {
    super.componentWillUnmount();
    window.removeEventListener('resize', this.measure);
    this.observer?.disconnect();
  }

  /** Takes the place and the sizes. */
  @bind
  private measure(): void {
    const element = this.body.current;
    if (!element) return;
    const { scrollTop: top, clientHeight: view, scrollHeight: total } = element;
    const last = this.state;
    if (last.top !== top || last.view !== view || last.total !== total) this.setState({ top, view, total });
  }

  /** The bar moves the content. */
  @bind
  private scrollTo(top: number): void {
    if (this.body.current) this.body.current.scrollTop = top;
    this.measure();
  }
}
