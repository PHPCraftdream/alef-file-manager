import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { ListSwitches } from './ListSwitches.tsx';
import { NavButtons } from './NavButtons.tsx';
import { PathBar } from './PathBar.tsx';

/** The way around the focused pane and what every list shows. */
export class Toolbar extends AppComponent {
  /** Draws the row. */
  render() {
    return (
      <div className="tool-bar">
        <NavButtons />
        <PathBar />
        <ListSwitches />
      </div>
    );
  }
}
