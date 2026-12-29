import { copyStyle } from './copyStyle.ts';
import type { Half, Style, Styled } from './types.ts';

/** Changes the style of the whole list or of one half; a half changed for the first time parts the two. */
export function restyle(look: Styled, part: Half | 'all', patch: Partial<Style>): void {
  if (part === 'all') {
    Object.assign(look, patch);
    return;
  }
  look.halves ??= { dirs: copyStyle(look), files: copyStyle(look) };
  Object.assign(look.halves[part], patch);
}
