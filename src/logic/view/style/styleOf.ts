import type { Half, Style, Styled } from './types.ts';

/** The style of the whole list, or of a half: that of the whole one until it has its own. */
export function styleOf(look: Styled, part: Half | 'all'): Style {
  return part === 'all' || !look.halves ? look : look.halves[part];
}
