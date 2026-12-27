import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { Notices } from '#src/ui/chrome/Notices.tsx';
import { Overlays } from '#src/ui/chrome/overlay/Overlays.tsx';
import { StatusBar } from '#src/ui/chrome/StatusBar.tsx';
import { TitleBar } from '#src/ui/chrome/TitleBar.tsx';
import { Sidebar } from '#src/ui/tree/Sidebar.tsx';
import { Content } from '#src/ui/view/Content.tsx';

/** The parts of the window: the side panel over its whole height, the tabs and lists beside it. */
export class Shell extends AppComponent {
  /** Lays the parts out. */
  render() {
    return (
      <div className="window-frame">
        <div className="app-screen">
          <Sidebar />
          <div className="app-main">
            <TitleBar />
            <Notices />
            <Content />
            <StatusBar />
          </div>
          <Overlays />
        </div>
      </div>
    );
  }
}
