import { appToken } from '#src/stores/app/appToken.ts';
import { settingsToken } from '#src/stores/settings/settingsToken.ts';
import { LanguageSwitch } from '#src/ui/chrome/switches/LanguageSwitch.tsx';
import { ThemeSwitch } from '#src/ui/chrome/switches/ThemeSwitch.tsx';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { IconButton } from '#src/ui/common/IconButton.tsx';
import { Resizer } from './Resizer.tsx';
import { TreeRoots } from './TreeRoots.tsx';
import { TreeSettings } from './TreeSettings.tsx';

/** The side panel with the folder tree. */
export class Sidebar extends AppComponent {
  /** Draws the panel unless it is turned off. */
  render() {
    const app = this.resolve(appToken);
    const { sidebar, sidebarWidth } = this.useCarburetor(this.resolve(settingsToken));
    const { configuring } = this.useCarburetor(app);
    if (!sidebar) return null;
    return (
      <>
        <aside className="side-panel" style={{ width: sidebarWidth }}>
          <div className="side-header">
            <span className="side-title">{this.translate('tree')}</span>
            <IconButton icon="gear" label={this.translate('configureTree')} onClick={app.toggleConfiguring} />
          </div>
          {configuring && <TreeSettings />}
          <TreeRoots />
          <ThemeSwitch />
          <LanguageSwitch />
        </aside>
        <Resizer />
      </>
    );
  }
}
