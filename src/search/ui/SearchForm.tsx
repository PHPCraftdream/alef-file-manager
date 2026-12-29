import { bind } from '@react-carburetor/core';
import type { ChangeEvent, FormEvent } from 'react';
import { settingsToken } from '#src/stores/settings/settingsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { searchToken } from '#src/search/searchToken.ts';
import { DateRow } from './DateRow.tsx';
import { PatternRow } from './PatternRow.tsx';

/** What is searched, where, and the button that starts or ends the walk. */
export class SearchForm extends AppComponent<{ id: string }> {
  /** Draws the rows of the query; `Enter` in any field searches. */
  render() {
    const { id } = this.props;
    const { form, status } = this.useCarburetor(this.resolve(searchToken)).searches[id];
    const { showHidden } = this.useCarburetor(this.resolve(settingsToken));
    return (
      <form className="search-form" onSubmit={this.run}>
        <div className="search-row">
          <span className="search-label">{this.translate('searchIn')}</span>
          <input type="text" dir="ltr" aria-label={this.translate('searchIn')} value={form.root}
            className="search-field" onChange={this.where} />
        </div>
        <PatternRow id={id} of="name" />
        <PatternRow id={id} of="content" />
        <div className="search-row">
          <DateRow id={id} of="modified" />
          <DateRow id={id} of="created" />
          <DateRow id={id} of="accessed" />
        </div>
        <div className="search-row">
          <button type="submit" className="main-button" disabled={!form.root}>{this.translate('searchRun')}</button>
          {status === 'running' && (
            <button type="button" className="action-button" onClick={this.stop}>{this.translate('searchStop')}</button>
          )}
          <button type="button" className="action-button" aria-pressed={showHidden} onClick={this.hidden}>
            {this.translate(showHidden ? 'searchWithHidden' : 'searchWithoutHidden')}
          </button>
          <span className="search-note">{this.translate('dateHint')}</span>
        </div>
      </form>
    );
  }

  /** Takes the folder to search. */
  @bind
  private where(event: ChangeEvent<HTMLInputElement>): void {
    this.resolve(searchToken).edit(this.props.id, { root: event.target.value });
  }

  /** Starts the walk. */
  @bind
  private run(event: FormEvent): void {
    event.preventDefault();
    const { showHidden } = this.resolve(settingsToken).getData();
    void this.resolve(searchToken).run(this.props.id, showHidden);
  }

  /** Ends the walk. */
  @bind
  private stop(): void {
    this.resolve(searchToken).stop(this.props.id);
  }

  /** Hidden files are searched or not, as they are listed or not. */
  @bind
  private hidden(): void {
    this.resolve(settingsToken).toggle('showHidden');
  }
}
