import { settingsToken } from '#src/stores/settings/settingsToken.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { DragHandle } from '#src/ui/chrome/window/DragHandle.tsx';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { IconButton } from '#src/ui/common/IconButton.tsx';
import { Resizer } from './Resizer.tsx';
import { TreeRoots } from './TreeRoots.tsx';

/** The side panel with the folder tree. */
export class Sidebar extends AppComponent {
  /** Draws the panel unless it is turned off. */
  render() {
    const { sidebar, sidebarWidth } = this.useCarburetor(this.resolve(settingsToken));
    if (!sidebar) return null;
    return (
      <>
        <aside className="side-panel" style={{ width: sidebarWidth }}>
          <div className="side-header" dir="ltr">
            <img src="/logo-32x32.png" alt="" className="title-logo" />
            <DragHandle label={this.translate('tree')} />
            <IconButton icon="gear" label={this.translate('settings')} onClick={this.resolve(tabsToken).openSettings} />
          </div>
          <TreeRoots />
        </aside>
        <Resizer />
      </>
    );
  }
}
