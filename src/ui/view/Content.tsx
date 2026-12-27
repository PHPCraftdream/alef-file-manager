import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { Pane } from './Pane.tsx';

/** The panes of the shown tab, side by side. */
export class Content extends AppComponent {
  /** The first pane stays mounted whatever the tab, so that focus and size survive. */
  render() {
    const { tabs, active } = this.useCarburetor(this.resolve(tabsToken));
    const split = (tabs[active]?.panes.length ?? 0) > 1;
    return (
      <main className="view-area">
        <Pane key="left" pane={0} />
        {split && <Pane key="right" pane={1} />}
      </main>
    );
  }
}
