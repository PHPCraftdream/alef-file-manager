import { bind } from '@react-carburetor/core';
import type { ChangeEvent } from 'react';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { searchToken } from '#src/search/searchToken.ts';
import type { DateField } from '#src/search/types.ts';

const LABELS: Record<DateField, string> = {
  modified: 'dateModified',
  created: 'dateCreated',
  accessed: 'dateAccessed',
};

export interface DateRowProps {
  id: string;
  of: DateField;
}

/** The days between which one of the times of an entry must lie. */
export class DateRow extends AppComponent<DateRowProps> {
  /** Draws the two fields. */
  render() {
    const { id, of } = this.props;
    const days = this.useCarburetor(this.resolve(searchToken)).searches[id].form[of];
    const label = this.translate(LABELS[of]);
    return (
      <span className="date-range">
        <span className="search-label">{label}</span>
        <input type="text" dir="ltr" name="from" aria-label={`${label}: ${this.translate('dateFrom')}`}
          placeholder={this.translate('dateFrom')} value={days.from} className="date-field" onChange={this.type} />
        <input type="text" dir="ltr" name="to" aria-label={`${label}: ${this.translate('dateTo')}`}
          placeholder={this.translate('dateTo')} value={days.to} className="date-field" onChange={this.type} />
      </span>
    );
  }

  /** Takes what is typed into one of the two. */
  @bind
  private type(event: ChangeEvent<HTMLInputElement>): void {
    const { id, of } = this.props;
    const store = this.resolve(searchToken);
    const days = store.getData().searches[id].form[of];
    store.edit(id, { [of]: { from: days.from, to: days.to, [event.target.name]: event.target.value } });
  }
}
