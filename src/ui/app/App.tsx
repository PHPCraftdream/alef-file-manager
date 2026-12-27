import { AntiHookComponent, CarburetorProvider, CarburetorScope } from '@react-carburetor/core';
import { settingsToken } from '#src/stores/settings/settingsToken.ts';
import { Shell } from './Shell.tsx';
import { Shortcuts } from './Shortcuts.tsx';
import { Wiring } from './Wiring.tsx';

/** The application and the stores that live as long as it does. */
export class App extends AntiHookComponent {
  private readonly stores = new CarburetorScope();

  /** Gives the stores to everything below; another language draws the window anew. */
  render() {
    const { language } = this.useCarburetor(this.stores.get(settingsToken));
    return (
      <CarburetorProvider scope={this.stores}>
        <Wiring />
        <Shortcuts />
        <Shell key={language} />
      </CarburetorProvider>
    );
  }
}
