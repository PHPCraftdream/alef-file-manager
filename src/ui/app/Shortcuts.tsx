import { bind } from '@react-carburetor/core';
import { commandOf } from '#src/logic/nav/shortcuts/commandOf.ts';
import { resultsToken } from '#src/search/results/resultsToken.ts';
import { appToken } from '#src/stores/app/appToken.ts';
import { folderTokens } from '#src/stores/folder/folderTokens.ts';
import { placesToken } from '#src/stores/places/placesToken.ts';
import { settingsToken } from '#src/stores/settings/settingsToken.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { transferToken } from '#src/stores/transfer/transferToken.ts';
import { treeToken } from '#src/stores/tree/treeToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { runCommand, type Stores } from './runCommand.ts';

/** The keys of the whole window; draws nothing. */
export class Shortcuts extends AppComponent {
  /** Nothing to draw. */
  render() {
    return null;
  }

  /** Listens while the window shows the application. */
  protected useEffects(): void {
    this.useEffect('keys', this.listen, []);
  }

  /** Starts listening; the returned function stops it. */
  @bind
  private listen(): () => void {
    window.addEventListener('keydown', this.press);
    return this.unlisten;
  }

  /** Stops listening. */
  @bind
  private unlisten(): void {
    window.removeEventListener('keydown', this.press);
  }

  /** The stores a command may touch. */
  private stores(): Stores {
    return {
      app: this.resolve(appToken),
      folders: [this.resolve(folderTokens[0]), this.resolve(folderTokens[1])],
      places: this.resolve(placesToken),
      results: this.resolve(resultsToken),
      settings: this.resolve(settingsToken),
      tabs: this.resolve(tabsToken),
      transfer: this.resolve(transferToken),
      tree: this.resolve(treeToken),
    };
  }

  /** Runs the command of a key press. */
  @bind
  private press(event: KeyboardEvent): void {
    const app = this.resolve(appToken);
    const { menu, dialog } = app.getData();
    if (menu || dialog) {
      // What is on top takes the keys; Escape closes it.
      if (event.key === 'Escape') app.uncover();
      return;
    }
    const command = commandOf(event, event.target instanceof HTMLInputElement);
    if (!command) return;
    event.preventDefault();
    runCommand(command, this.stores());
  }
}
