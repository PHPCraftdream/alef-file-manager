import { GLYPH_INK } from '#src/logic/view/format/glyphInk.ts';
import { settingsToken } from '#src/stores/settings/settingsToken.ts';
import { AppComponent } from './AppComponent.tsx';

const PATHS = {
  back: 'M10 3 5 8l5 5',
  forward: 'M6 3l5 5-5 5',
  up: 'M3 9l5-5 5 5M8 4v9',
  refresh: 'M13 8a5 5 0 1 1-1.6-3.7M12 1.5v3.2H8.8',
  minimize: 'M3 11h10',
  maximize: 'M3 3h10v10H3z',
  restore: 'M3 6h7v7H3zM6 6V3h7v7h-3',
  close: 'm4 4 8 8m0-8-8 8',
  plus: 'M8 3v10M3 8h10',
  split: 'M2 3h12v10H2zM8 3v10',
  mixed: 'M2 3h12v10H2z',
  beside: 'M2 3h12v10H2zM8 3v10M3.5 6h3M3.5 8.5h3',
  stacked: 'M2 3h12v10H2zM2 8h12',
  folder: 'M2 3.5h4l1.5 2H14v7H2z',
  open: 'M4 6l4 4 4-4',
  closed: 'M6 4l4 4-4 4',
  gear: 'M2 4.5h7M13 4.5h1M9 2.5v4h4v-4zM2 11.5h1M7 11.5h7M3 9.5v4h4v-4z',
  table: 'M2 3h12v10H2zM2 6.5h12M6.5 6.5V13',
  rows: 'M3 4h10M3 8h10M3 12h10',
  tiles: 'M3 3h4v4H3zM9 3h4v4H9zM3 9h4v4H3zM9 9h4v4H9z',
  ascending: 'M8 13V3M4 7l4-4 4 4',
  descending: 'M8 3v10M4 9l4 4 4-4',
  group: 'M2 3h9M5 6h9M2 10h9M5 13h9',
  filter: 'M2 3h12L9.5 8.5V13l-3-1.5v-3z',
  search: 'M7 2.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zM10.5 10.5 14 14',
};

export type GlyphName = keyof typeof PATHS;

let drawn = 0;

/** A line drawing in the ink of the theme. */
export class Glyph extends AppComponent<{ icon: GlyphName }> {
  /**
   * Servo keeps one picture for equal drawings and drops it with the first of them that goes, which blanks
   * the rest: a number of its own makes every drawing different.
   */
  private readonly piece = ++drawn;

  /** Draws the icon; the `color` attribute travels with the picture Servo makes of it. */
  render() {
    const { icon } = this.props;
    const { theme } = this.useCarburetor(this.resolve(settingsToken));
    const mirrored = icon === 'back' || icon === 'forward' || icon === 'closed';
    return (
      // Servo keeps the picture of an svg while only its path changes, so another drawing is another element.
      <svg key={icon} data-piece={this.piece} aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"
        color={GLYPH_INK[theme]} className={mirrored ? 'mirrored-glyph' : 'line-glyph'}>
        <path d={PATHS[icon]} fill="none" stroke="currentColor" strokeWidth="1.3" />
      </svg>
    );
  }
}
