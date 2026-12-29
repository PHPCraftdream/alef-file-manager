import { bind } from '@react-carburetor/core';
import { languages } from '#src/i18n/languages.ts';
import type { Language } from '#src/i18n/types.ts';
import { settingsToken } from '#src/stores/settings/settingsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { ChoiceGroup, type Choice } from '#src/ui/common/ChoiceGroup.tsx';

const CHOICES: readonly Choice[] = languages.map(toChoice);

/** A language under its own name. */
function toChoice({ code, name }: (typeof languages)[number]): Choice {
  return { value: code, label: name };
}

/** The language of the interface. */
export class LanguageSwitch extends AppComponent {
  /** Draws a button per language. */
  render() {
    const { language } = this.useCarburetor(this.resolve(settingsToken));
    return (
      <ChoiceGroup legend={this.translate('language')} choices={CHOICES} chosen={[language]} onChoose={this.choose}
        literal />
    );
  }

  /** Changes the language. */
  @bind
  private choose(code: string): void {
    this.resolve(settingsToken).change('language', code as Language);
  }
}
