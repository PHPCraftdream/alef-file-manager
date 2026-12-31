import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { PartsControls } from '#src/ui/toolbar/view/PartsControls.tsx';
import { Lists } from '#src/ui/view/Lists.tsx';
import { RESULTS } from '#src/search/results/resultsPane.ts';
import { searchToken } from '#src/search/searchToken.ts';
import type { Search } from '#src/search/types.ts';

type Progress = Readonly<Pick<Search, 'status' | 'error' | 'count' | 'scanned' | 'skipped' | 'truncated'>>;

/** What was found, listed like a folder, under how far the search is. */
export class SearchResults extends AppComponent<{ id: string }> {
  /** Draws nothing before the first search. */
  render() {
    const search = this.useCarburetor(this.resolve(searchToken)).searches[this.props.id];
    if (search.status === 'idle') return null;
    return (
      <>
        <div className="search-head">
          <output className="search-summary">{this.summary(search)}</output>
          <PartsControls pane={RESULTS} />
        </div>
        <Lists pane={RESULTS} />
      </>
    );
  }

  /** What the line over the results says. */
  private summary({ status, error, count, scanned, skipped, truncated }: Progress): string {
    if (status === 'failed') {
      const bad = error === 'modified' || error === 'created' || error === 'accessed';
      return this.translate(bad ? 'searchBadDate' : 'searchFailed', { code: error });
    }
    const parts = [this.translate('searchFound', { count }), this.translate('searchScanned', { count: scanned })];
    if (skipped) parts.push(this.translate('searchSkipped', { count: skipped }));
    if (truncated) parts.push(this.translate('searchTruncated'));
    if (status !== 'done') parts.push(this.translate(status === 'running' ? 'searchRunning' : 'searchStopped'));
    return parts.join(' · ');
  }
}
