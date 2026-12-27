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
  restore: 'M5 3h8v8h-2M3 5h8v8H3z',
  close: 'm4 4 8 8m0-8-8 8',
  plus: 'M8 3v10M3 8h10',
  split: 'M2 3h12v10H2zM8 3v10',
  open: 'M4 6l4 4 4-4',
  closed: 'M6 4l4 4-4 4',
  gear: 'M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM8 1v2.5M8 12.5V15M1 8h2.5M12.5 8H15M3 3l1.8 1.8M11.2 11.2 13 13M13 3l-1.8 1.8M4.8 11.2 3 13',
  ascending: 'M8 13V3M4 7l4-4 4 4',
  descending: 'M8 3v10M4 9l4 4 4-4',
};

export type GlyphName = keyof typeof PATHS;

/** A line drawing in the ink of the theme. */
export class Glyph extends AppComponent<{ icon: GlyphName }> {
  /** Draws the icon; the `color` attribute travels with the picture Servo makes of it. */
  render() {
    const { icon } = this.props;
    const { theme } = this.useCarburetor(this.resolve(settingsToken));
    const mirrored = icon === 'back' || icon === 'forward' || icon === 'closed';
    return (
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" color={GLYPH_INK[theme]}
        className={mirrored ? 'mirrored-glyph' : 'line-glyph'}>
        <path d={PATHS[icon]} fill="none" stroke="currentColor" strokeWidth="1.3" />
      </svg>
    );
  }
}
