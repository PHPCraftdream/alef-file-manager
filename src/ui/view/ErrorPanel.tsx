import { bind } from '@react-carburetor/core';
import { parentOf } from '#src/logic/files/paths/parentOf.ts';
import { folderTokens } from '#src/stores/folder/folderTokens.ts';
import { placesToken } from '#src/stores/places/placesToken.ts';
import { paneOf } from '#src/stores/tabs/paneOf.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';

const MESSAGES: Record<string, string> = {
  PERMISSION_DENIED: 'errorDenied',
  NOT_FOUND: 'errorNotFound',
  NOT_A_DIRECTORY: 'errorNotFolder',
  BUSY: 'errorBusy',
};

/** Why the folder cannot be read and where to go instead. */
export class ErrorPanel extends AppComponent<{ code: string; pane: number }> {
  /** Draws the reason and the ways out. */
  render() {
    const { code } = this.props;
    const store = this.resolve(tabsToken);
    const history = paneOf(this.useCarburetor(store), this.props.pane)?.history;
    const top = !history || parentOf(history.current.path) === null;
    return (
      <div className="error-panel">
        <p role="alert" className="error-message">{this.translate(MESSAGES[code] ?? 'errorOther', { code })}</p>
        <div className="error-actions">
          <button type="button" className="action-button" disabled={!history?.back.length} onClick={store.back}>
            {this.translate('back')}
          </button>
          <button type="button" className="action-button" disabled={top} onClick={store.up}>
            {this.translate('up')}
          </button>
          <button type="button" className="action-button" onClick={this.home}>{this.translate('home')}</button>
          <button type="button" className="action-button" onClick={this.resolve(folderTokens[this.props.pane]).refresh}>
            {this.translate('retry')}
          </button>
        </div>
      </div>
    );
  }

  /** The home folder. */
  @bind
  private home(): void {
    const home = this.resolve(placesToken).home();
    if (home) this.resolve(tabsToken).visit(home);
  }
}
