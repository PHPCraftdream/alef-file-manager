import { bind } from '@react-carburetor/core';
import { nativeWindow } from '#src/native/window.ts';
import { appToken } from '#src/stores/app/appToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { Glyph } from '#src/ui/common/Glyph.tsx';

/** Minimize, maximize and close. */
export class WindowButtons extends AppComponent {
  /** Draws the three buttons. */
  render() {
    const state = this.useCarburetor(this.resolve(appToken)).window;
    const maximized = state?.maximized ?? false;
    return (
      <div className="window-buttons">
        <button type="button" className="window-button" disabled={!state} onClick={this.minimize}
          aria-label={this.translate('minimizeWindow')}>
          <Glyph icon="minimize" />
        </button>
        <button type="button" className="window-button" disabled={!state} onClick={this.toggle}
          aria-label={this.translate(maximized ? 'restoreWindow' : 'maximizeWindow')}>
          <Glyph icon={maximized ? 'restore' : 'maximize'} />
        </button>
        <button type="button" className="close-button" disabled={!state} onClick={this.close}
          aria-label={this.translate('closeWindow')}>
          <Glyph icon="close" />
        </button>
      </div>
    );
  }

  /** Hides the window. */
  @bind
  private minimize(): void {
    void nativeWindow.minimize().catch(this.resolve(appToken).fail);
  }

  /** Maximizes and restores. */
  @bind
  private toggle(): void {
    void nativeWindow.toggleMaximize().catch(this.resolve(appToken).fail);
  }

  /** Closes the window. */
  @bind
  private close(): void {
    void nativeWindow.close().catch(this.resolve(appToken).fail);
  }
}
