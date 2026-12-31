import { bind } from '@react-carburetor/core';
import type { ChangeEvent, FormEvent } from 'react';
import { expandHome } from '#src/logic/files/paths/expandHome.ts';
import { isWindows } from '#src/logic/files/paths/os/isWindows.ts';
import { toSystemPath } from '#src/logic/files/paths/os/toSystemPath.ts';
import { normalizePath } from '#src/native/desktop/normalizePath.ts';
import { appToken } from '#src/stores/app/appToken.ts';
import { placesToken } from '#src/stores/places/placesToken.ts';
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
    void this.start().catch(this.resolve(appToken).fail);
  }

  /** Searches the typed folder under its canonical spelling, which the paths of the results begin with. */
  private async start(): Promise<void> {
    const { id } = this.props;
    const store = this.resolve(searchToken);
    const home = this.resolve(placesToken).home() ?? '';
    const typed = store.getData().searches[id].form.root;
    const root = await normalizePath(expandHome(toSystemPath(typed, isWindows(home)), home));
    store.edit(id, { root });
    await store.run(id, this.resolve(settingsToken).getData().showHidden);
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
