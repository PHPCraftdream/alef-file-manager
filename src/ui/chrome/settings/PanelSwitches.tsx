import { bind } from '@react-carburetor/core';
import { settingsToken } from '#src/stores/settings/settingsToken.ts';
import type { Switch } from '#src/stores/settings/types.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { ChoiceGroup } from '#src/ui/common/ChoiceGroup.tsx';

const SWITCHES: readonly { value: Switch; label: string }[] = [
  { value: 'sidebar', label: 'showSidebar' },
  { value: 'showPlaces', label: 'showPlaces' },
  { value: 'showPinned', label: 'showPinned' },
  { value: 'showDisks', label: 'showDisks' },
  { value: 'follow', label: 'followFolder' },
];

/** Whether there is a side panel, and what its tree shows. */
export class PanelSwitches extends AppComponent {
  /** Draws the switches. */
  render() {
    const settings = this.useCarburetor(this.resolve(settingsToken));
    const chosen: string[] = [];
    for (const { value } of SWITCHES) {
      if (settings[value]) chosen.push(value);
    }
    return (
      <ChoiceGroup legend={this.translate('settingsPanel')} choices={SWITCHES} chosen={chosen}
        onChoose={this.flip} />
    );
  }

  /** Turns a switch over. */
  @bind
  private flip(key: string): void {
    this.resolve(settingsToken).toggle(key as Switch);
  }
}
