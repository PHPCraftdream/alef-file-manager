import { appToken } from '#src/stores/app/appToken.ts';
import { settingsToken } from '#src/stores/settings/settingsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { TabBar } from '#src/ui/tabs/TabBar.tsx';
import { DragHandle } from './window/DragHandle.tsx';
import { WindowButtons } from './window/WindowButtons.tsx';

/** The top of the lists: the tabs, and what a window without a system frame needs. */
export class TitleBar extends AppComponent {
  /** The room left by the tabs drags the window; the logo stands here while the side panel is hidden. */
  render() {
    const state = this.useCarburetor(this.resolve(appToken)).window;
    const { sidebar } = this.useCarburetor(this.resolve(settingsToken));
    const framed = !!state?.decorated;
    return (
      <header className="title-bar" dir="ltr">
        {!sidebar && <img src="/logo-32x32.png" alt="" className="title-logo" />}
        <TabBar />
        {!framed && <DragHandle />}
        {!framed && <WindowButtons />}
      </header>
    );
  }
}
