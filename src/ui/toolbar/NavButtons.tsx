import { bind } from '@react-carburetor/core';
import { parentOf } from '#src/logic/files/paths/parentOf.ts';
import { folderToken } from '#src/stores/folder/folderToken.ts';
import { placesToken } from '#src/stores/places/placesToken.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { IconButton } from '#src/ui/common/IconButton.tsx';

/** Back, forward, up and read again. */
export class NavButtons extends AppComponent {
  /** Draws the buttons. */
  render() {
    const store = this.resolve(tabsToken);
    const { tabs, active } = this.useCarburetor(store);
    const history = tabs[active]?.history;
    const parent = history ? parentOf(history.current.path) : null;
    return (
      <div className="nav-group">
        <IconButton icon="back" label={this.translate('back')} disabled={!history?.back.length} onClick={store.back} />
        <IconButton icon="forward" label={this.translate('forward')} disabled={!history?.forward.length}
          onClick={store.forward} />
        <IconButton icon="up" label={this.translate('up')} disabled={parent === null} onClick={store.up} />
        <IconButton icon="refresh" label={this.translate('refresh')} onClick={this.refresh} />
      </div>
    );
  }

  /** Reads the folder and the disks again. */
  @bind
  private refresh(): void {
    this.resolve(folderToken).refresh();
    this.resolve(placesToken).refresh();
  }
}
