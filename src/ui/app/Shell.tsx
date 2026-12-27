import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { Notices } from '#src/ui/chrome/Notices.tsx';
import { StatusBar } from '#src/ui/chrome/StatusBar.tsx';
import { TitleBar } from '#src/ui/chrome/TitleBar.tsx';
import { TabBar } from '#src/ui/tabs/TabBar.tsx';
import { Toolbar } from '#src/ui/toolbar/Toolbar.tsx';
import { Sidebar } from '#src/ui/tree/Sidebar.tsx';
import { Content } from '#src/ui/view/Content.tsx';

/** The parts of the window. */
export class Shell extends AppComponent {
  /** Lays the parts out. */
  render() {
    return (
      <div className="window-frame">
        <div className="app-screen">
          <TitleBar />
          <Notices />
          <TabBar />
          <Toolbar />
          <div className="app-body">
            <Sidebar />
            <Content />
          </div>
          <StatusBar />
        </div>
      </div>
    );
  }
}
