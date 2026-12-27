import { bind } from '@react-carburetor/core';
import { settingsToken } from '#src/stores/settings/settingsToken.ts';
import type { Theme } from '#src/stores/settings/types.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { ChoiceGroup, type Choice } from '#src/ui/common/ChoiceGroup.tsx';

const CHOICES: readonly Choice[] = [
  { value: 'dark', label: 'themeDark' },
  { value: 'light', label: 'themeLight' },
  { value: 'contrast', label: 'themeContrast' },
];

/** The colours of the interface. */
export class ThemeSwitch extends AppComponent {
  /** Draws a button per theme. */
  render() {
    const { theme } = this.useCarburetor(this.resolve(settingsToken));
    return (
      <ChoiceGroup legend={this.translate('theme')} choices={CHOICES} chosen={[theme]} onChoose={this.choose} />
    );
  }

  /** Changes the theme. */
  @bind
  private choose(theme: string): void {
    this.resolve(settingsToken).change('theme', theme as Theme);
  }
}
