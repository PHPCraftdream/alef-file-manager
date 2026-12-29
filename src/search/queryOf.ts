import type { SearchOptions, SearchPattern, TimeSpan } from '@alef-runtime/api';
import { parseDay } from './parseDay.ts';
import type { DateField, Days, Field, Form } from './types.ts';

/** The dates of a search. */
const DATES: readonly DateField[] = ['modified', 'created', 'accessed'];

/** A field that holds something. */
function patternOf({ text, kind, matchCase }: Field): SearchPattern | undefined {
  return text ? { text, kind, caseSensitive: matchCase } : undefined;
}

/** The span of two days; `undefined` when neither is typed, `null` when one cannot be read. */
function spanOf({ from, to }: Days): TimeSpan | null | undefined {
  const first = parseDay(from, false);
  const last = parseDay(to, true);
  if (first === null || last === null) return null;
  return first === undefined && last === undefined ? undefined : { from: first, to: last };
}

/** What the runtime is asked for the form, or the date of it that cannot be read. */
export function queryOf(form: Form, hidden: boolean): { options: SearchOptions } | { bad: DateField } {
  const options: SearchOptions = { name: patternOf(form.name), content: patternOf(form.content), hidden };
  for (const date of DATES) {
    const span = spanOf(form[date]);
    if (span === null) return { bad: date };
    if (span) options[date] = span;
  }
  return { options };
}
