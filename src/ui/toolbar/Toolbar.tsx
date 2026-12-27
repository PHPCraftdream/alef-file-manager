import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { NavButtons } from './NavButtons.tsx';
import { PathBar } from './PathBar.tsx';
import { ViewControls } from './ViewControls.tsx';

/** The way around and the look of the list. */
export class Toolbar extends AppComponent {
  /** Draws both rows. */
  render() {
    return (
      <>
        <div className="tool-bar">
          <NavButtons />
          <PathBar />
        </div>
        <ViewControls />
      </>
    );
  }
}
