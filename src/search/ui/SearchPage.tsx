import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { searchToken } from '#src/search/searchToken.ts';
import { SearchForm } from './SearchForm.tsx';
import { SearchResults } from './SearchResults.tsx';

/** The search of one tab: what is asked above, what is found below. */
export class SearchPage extends AppComponent<{ id: string }> {
  /** Draws the form and the results once the tab has its search. */
  render() {
    const { id } = this.props;
    const { searches } = this.useCarburetor(this.resolve(searchToken));
    if (!searches[id]) return null;
    return (
      <div className="search-page">
        <SearchForm id={id} />
        <SearchResults id={id} />
      </div>
    );
  }

  /** A tab just opened starts from the folder it was opened on. */
  componentDidMount(): void {
    super.componentDidMount();
    const root = this.resolve(tabsToken).getData().tabs[this.props.id]?.root ?? '';
    this.resolve(searchToken).open(this.props.id, root);
  }
}
