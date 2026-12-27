import type { Theme } from '#src/stores/settings/types.ts';

/**
 * The ink of the line drawings in every theme, the neutral ink of the palette. Servo paints an inline
 * SVG as a picture of its own, so the CSS colour does not reach it and `currentColor` would be black.
 */
export const GLYPH_INK: Record<Theme, string> = { dark: '#e8f2f7', light: '#15232d', contrast: '#ffffff' };
