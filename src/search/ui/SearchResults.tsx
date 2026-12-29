import { bind } from '@react-carburetor/core';
import { createRef, type UIEvent } from 'react';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { Scrollbar } from '#src/ui/common/Scrollbar.tsx';
import { searchToken } from '#src/search/searchToken.ts';
import type { Search } from '#src/search/types.ts';
import { ResultRow } from './ResultRow.tsx';

/** The height of one hit. */
const ROW = 44;

/** Rows drawn beyond the ones in view. */
const SPARE = 4;

type Progress = Readonly<Pick<Search, 'status' | 'error' | 'scanned' | 'skipped' | 'truncated'>>;

interface State {
  top: number;
  height: number;
}

/** What was found, the rows in view only, under how far the search is. */
export class SearchResults extends AppComponent<{ id: string }, State> {
  private readonly body = createRef<HTMLDivElement>();
  private observer: ResizeObserver | null = null;
  state: State = { top: 0, height: 400 };

  /** Draws the summary and the rows. */
  render() {
    const { id } = this.props;
    const search = this.useCarburetor(this.resolve(searchToken)).searches[id];
    const { hits } = search;
    const { top, height } = this.state;
    const total = hits.count * ROW;
    const first = Math.max(0, Math.floor(top / ROW) - SPARE);
    const end = Math.min(hits.count, Math.ceil((top + height) / ROW) + SPARE);
    const pool = Math.ceil(height / ROW) + 2 * SPARE + 1;
    const rows = [];
    for (let index = first; index < end; index++) {
      const hit = hits.at(index);
      if (hit) rows.push(<ResultRow key={index % pool} hit={hit} top={index * ROW} height={ROW} />);
    }
    return (
      <>
        <output className="search-summary">{this.summary(search, hits.count)}</output>
        <div role="presentation" className="scroll-box">
          <div ref={this.body} role="presentation" className="grid-body" onScroll={this.scroll}>
            <ul className="grid-canvas" style={{ height: total }}>{rows}</ul>
          </div>
          <Scrollbar top={top} view={height} total={total} onScroll={this.scrollTo} />
        </div>
      </>
    );
  }

  /** What the line over the results says. */
  private summary({ status, error, scanned, skipped, truncated }: Progress, found: number): string {
    if (status === 'idle') return '';
    if (status === 'failed') {
      const bad = error === 'modified' || error === 'created' || error === 'accessed';
      return this.translate(bad ? 'searchBadDate' : 'searchFailed', { code: error });
    }
    const parts = [
      this.translate('searchFound', { count: found }),
      this.translate('searchScanned', { count: scanned }),
    ];
    if (skipped) parts.push(this.translate('searchSkipped', { count: skipped }));
    if (truncated) parts.push(this.translate('searchTruncated'));
    if (status !== 'done') parts.push(this.translate(status === 'running' ? 'searchRunning' : 'searchStopped'));
    return parts.join(' · ');
  }

  /** Follows the size of the list. */
  componentDidMount(): void {
    super.componentDidMount();
    window.addEventListener('resize', this.measure);
    if (typeof ResizeObserver === 'function' && this.body.current) {
      this.observer = new ResizeObserver(this.measure);
      this.observer.observe(this.body.current);
    }
    this.measure();
  }

  /** Stops following the size. */
  componentWillUnmount(): void {
    super.componentWillUnmount();
    window.removeEventListener('resize', this.measure);
    this.observer?.disconnect();
  }

  /** Takes the height of the list. */
  @bind
  private measure(): void {
    const height = this.body.current?.clientHeight;
    if (height && height !== this.state.height) this.setState({ height });
  }

  /** The list was scrolled. */
  @bind
  private scroll(event: UIEvent<HTMLDivElement>): void {
    this.setState({ top: event.currentTarget.scrollTop });
  }

  /** The bar moves the list. */
  @bind
  private scrollTo(top: number): void {
    const element = this.body.current;
    if (!element) return;
    element.scrollTop = top;
    this.setState({ top: element.scrollTop });
  }
}
