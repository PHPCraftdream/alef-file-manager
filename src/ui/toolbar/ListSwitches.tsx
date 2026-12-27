import { bind } from '@react-carburetor/core';
import { settingsToken } from '#src/stores/settings/settingsToken.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { ChoiceGroup, type Choice } from '#src/ui/common/ChoiceGroup.tsx';
import { IconButton } from '#src/ui/common/IconButton.tsx';

const SWITCHES: readonly Choice[] = [
  { value: 'foldersFirst', label: 'foldersFirst' },
  { value: 'showHidden', label: 'showHidden' },
];

/** What every list shows, and the splitting of the tab. */
export class ListSwitches extends AppComponent {
  /** Draws the switches and the button of the split. */
  render() {
    const { foldersFirst, showHidden } = this.useCarburetor(this.resolve(settingsToken));
    const { tabs, active } = this.useCarburetor(this.resolve(tabsToken));
    const split = (tabs[active]?.panes.length ?? 0) > 1;
    const listed = [foldersFirst ? 'foldersFirst' : '', showHidden ? 'showHidden' : ''];
    return (
      <>
        <ChoiceGroup legend={this.translate('shown')} choices={SWITCHES} chosen={listed} onChoose={this.flip}
          inline />
        <IconButton icon={split ? 'maximize' : 'split'} label={this.translate(split ? 'unsplit' : 'split')}
          onClick={this.resolve(tabsToken).split} />
      </>
    );
  }

  /** Turns a switch over. */
  @bind
  private flip(key: string): void {
    this.resolve(settingsToken).toggle(key as 'foldersFirst' | 'showHidden');
  }
}
