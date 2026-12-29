import type { ReactNode } from 'react';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { LanguageSwitch } from './LanguageSwitch.tsx';
import { ListSwitches } from './ListSwitches.tsx';
import { PanelSwitches } from './PanelSwitches.tsx';
import { ThemeSwitch } from './ThemeSwitch.tsx';

/** Every setting of the application, on a tab of its own. */
export class SettingsPage extends AppComponent {
  /** Draws the settings under their headings. */
  render() {
    return (
      <div className="settings-page">
        <h1 className="page-title">{this.translate('settings')}</h1>
        {this.renderSection('theme', <ThemeSwitch />)}
        {this.renderSection('language', <LanguageSwitch />)}
        {this.renderSection('settingsLists', <ListSwitches />)}
        {this.renderSection('settingsPanel', <PanelSwitches />)}
      </div>
    );
  }

  /** One heading with its switches. */
  private renderSection(name: string, switches: ReactNode) {
    return (
      <section className="settings-section">
        <h2 className="settings-heading">{this.translate(name)}</h2>
        {switches}
      </section>
    );
  }
}
