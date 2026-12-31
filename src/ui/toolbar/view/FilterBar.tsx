import { bind } from '@react-carburetor/core';
import { createRef, type ChangeEvent, type KeyboardEvent } from 'react';
import { select } from '#src/logic/view/selection/select.ts';
import { RESULTS } from '#src/search/results/resultsPane.ts';
import { appToken } from '#src/stores/app/appToken.ts';
import { listTokens } from '#src/search/results/listTokens.ts';
import type { Part } from '#src/stores/folder/types.ts';
import { paneOf } from '#src/stores/tabs/paneOf.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { IconButton } from '#src/ui/common/IconButton.tsx';

/** The open filter of a list: what is typed, how much of the list is left, and the way out. */
export class FilterBar extends AppComponent<{ pane: number; part: Part }> {
  private readonly input = createRef<HTMLInputElement>();
  /** Whether this filter was asked to take the keys. */
  private asked = false;

  /** Draws the field while the filter is open. */
  render() {
    const { pane, part } = this.props;
    const text = paneOf(this.useCarburetor(this.resolve(tabsToken)), pane)?.filters[part];
    const { listing } = this.useCarburetor(this.resolve(listTokens[pane]));
    const { filtering } = this.useCarburetor(this.resolve(appToken));
    this.asked = filtering?.pane === pane && filtering.part === part;
    if (text === undefined) return null;
    const whole = listing.part(part);
    const count = this.translate('filterCount', {
      shown: whole.matching(text).rows.length, total: whole.rows.length,
    });
    return (
      <div className="filter-bar">
        <input ref={this.input} type="text" dir="auto" aria-label={this.translate('filter')} value={text}
          placeholder={this.translate(pane === RESULTS ? 'filterFoundHint' : 'filterHint')}
          className="filter-field" onChange={this.type}
          onKeyDown={this.press} />
        <output className="filter-count">{count}</output>
        <IconButton icon="close" label={this.translate('filterClose')} onClick={this.close} />
      </div>
    );
  }

  /** The filter may have been opened by a key. */
  componentDidMount(): void {
    super.componentDidMount();
    this.takeKeys();
  }

  /** The filter may have just been asked for. */
  componentDidUpdate(previous: { pane: number; part: Part }): void {
    super.componentDidUpdate(previous);
    this.takeKeys();
  }

  /** Takes the keys when this filter was asked for. */
  private takeKeys(): void {
    if (!this.input.current || !this.asked) return;
    this.asked = false;
    this.resolve(appToken).endFilter();
    this.input.current.focus();
    this.input.current.select();
  }

  /** The store of the tabs, with the commands given to this pane. */
  private here() {
    const tabs = this.resolve(tabsToken);
    tabs.focus(this.props.pane);
    return tabs;
  }

  /** Gives the keys to the list under the field. */
  private leave(): void {
    this.input.current?.closest('section')?.querySelector<HTMLElement>('[role="grid"]')?.focus();
  }

  /** Shows the whole list again. */
  @bind
  private close(): void {
    this.leave();
    this.here().setFilter(this.props.part, undefined);
  }

  /** Takes what is typed. */
  @bind
  private type(event: ChangeEvent<HTMLInputElement>): void {
    this.here().setFilter(this.props.part, event.target.value);
  }

  /** `Enter` and the arrow go down to the list, `Escape` takes the filter away. */
  @bind
  private press(event: KeyboardEvent<HTMLInputElement>): void {
    if (event.key === 'Escape') this.close();
    else if (event.key === 'Enter' || event.key === 'ArrowDown') this.enter();
    else return;
    event.preventDefault();
  }

  /** Goes to the list, on its first row unless the cursor is on another one in sight. */
  private enter(): void {
    const { pane, part } = this.props;
    const tabs = this.here();
    const shown = tabs.list();
    const listed = this.resolve(listTokens[pane]).getData().listing.part(part).matching(shown?.filters[part]);
    if (listed.rows.length > 0 && listed.indexOf(shown?.selection.cursor ?? null) < 0) {
      tabs.select((selection) => select(selection, listed.rows, 0, 'single'));
    }
    this.leave();
  }
}
