import { bind } from '@react-carburetor/core';
import { settingsToken } from '#src/stores/settings/settingsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { ChoiceGroup, type Choice } from '#src/ui/common/ChoiceGroup.tsx';

const SWITCHES: readonly Choice[] = [
  { value: 'foldersFirst', label: 'foldersFirst' },
  { value: 'showHidden', label: 'showHidden' },
];

/** What every list shows. */
export class ListSwitches extends AppComponent {
  /** Draws the switches. */
  render() {
    const { foldersFirst, showHidden } = this.useCarburetor(this.resolve(settingsToken));
    const listed = [foldersFirst ? 'foldersFirst' : '', showHidden ? 'showHidden' : ''];
    return (
      <ChoiceGroup legend={this.translate('shown')} choices={SWITCHES} chosen={listed} onChoose={this.flip}
        inline />
    );
  }

  /** Turns a switch over. */
  @bind
  private flip(key: string): void {
    this.resolve(settingsToken).toggle(key as 'foldersFirst' | 'showHidden');
  }
}
