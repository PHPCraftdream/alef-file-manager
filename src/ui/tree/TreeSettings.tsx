import { bind } from '@react-carburetor/core';
import { settingsToken } from '#src/stores/settings/settingsToken.ts';
import type { Switch } from '#src/stores/settings/types.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { ChoiceGroup } from '#src/ui/common/ChoiceGroup.tsx';

const SWITCHES: readonly { value: Switch; label: string }[] = [
  { value: 'showPlaces', label: 'showPlaces' },
  { value: 'showPinned', label: 'showPinned' },
  { value: 'showDisks', label: 'showDisks' },
  { value: 'follow', label: 'followFolder' },
  { value: 'showHidden', label: 'showHidden' },
];

/** What the tree shows. */
export class TreeSettings extends AppComponent {
  /** Draws the switches and the way to keep a folder. */
  render() {
    const settings = this.useCarburetor(this.resolve(settingsToken));
    const chosen: string[] = [];
    for (const { value } of SWITCHES) {
      if (settings[value]) chosen.push(value);
    }
    return (
      <div className="settings-panel">
        <ChoiceGroup legend={this.translate('configureTree')} choices={SWITCHES} chosen={chosen}
          onChoose={this.flip} />
        <button type="button" className="text-button" onClick={this.pin}>{this.translate('pinCurrent')}</button>
      </div>
    );
  }

  /** Turns a switch over. */
  @bind
  private flip(key: string): void {
    this.resolve(settingsToken).toggle(key as Switch);
  }

  /** Keeps the folder of the shown tab in the tree. */
  @bind
  private pin(): void {
    const path = this.resolve(tabsToken).current()?.history.current.path;
    if (path) this.resolve(settingsToken).pin(path);
  }
}
