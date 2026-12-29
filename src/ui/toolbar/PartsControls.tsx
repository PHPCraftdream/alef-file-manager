import { bind } from '@react-carburetor/core';
import { settingsToken } from '#src/stores/settings/settingsToken.ts';
import type { Settings } from '#src/stores/settings/types.ts';
import { paneOf } from '#src/stores/tabs/paneOf.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { ChoiceGroup, type Choice } from '#src/ui/common/ChoiceGroup.tsx';

const PARTS: readonly Choice[] = [
  { value: 'mixed', label: 'partsMixed', icon: 'mixed' },
  { value: 'beside', label: 'partsBeside', icon: 'beside' },
  { value: 'stacked', label: 'partsStacked', icon: 'stacked' },
];

/** Whether a pane shows folders and files together or apart. */
export class PartsControls extends AppComponent<{ pane: number }> {
  /** Draws the three layouts. */
  render() {
    const shown = paneOf(this.useCarburetor(this.resolve(tabsToken)), this.props.pane);
    if (!shown) return null;
    return (
      <ChoiceGroup legend={this.translate('parts')} choices={PARTS} chosen={[shown.parts]} onChoose={this.choose}
        inline bare />
    );
  }

  /** Folders and files together or apart, here and in the tabs to come. */
  @bind
  private choose(parts: string): void {
    const tabs = this.resolve(tabsToken);
    tabs.focus(this.props.pane);
    tabs.setParts(parts as Settings['parts']);
    this.resolve(settingsToken).change('parts', parts as Settings['parts']);
  }
}
