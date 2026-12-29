import { SearchPage } from '#src/search/ui/SearchPage.tsx';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { SettingsPage } from '#src/ui/chrome/settings/SettingsPage.tsx';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { Pane } from './Pane.tsx';

/** The panes of the shown tab, side by side. */
export class Content extends AppComponent {
  /** The first pane stays mounted over the tabs with lists, so that focus and size survive. */
  render() {
    const { tabs, active } = this.useCarburetor(this.resolve(tabsToken));
    if (tabs[active]?.page === 'settings') {
      return (
        <main className="view-area">
          <SettingsPage />
        </main>
      );
    }
    if (tabs[active]?.page === 'search') {
      return (
        <main className="view-area">
          <SearchPage key={active} id={active} />
        </main>
      );
    }
    const split = (tabs[active]?.panes.length ?? 0) > 1;
    return (
      <main className="view-area">
        <Pane key="left" pane={0} />
        {split && <Pane key="right" pane={1} />}
      </main>
    );
  }
}
