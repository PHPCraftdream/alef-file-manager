import { ScopedAntiHookComponent } from '@react-carburetor/core';
import i18next from 'i18next';
import { settingsToken } from '#src/stores/settings/settingsToken.ts';

/** A component of this application: its stores come from the scope, its words from the settings. */
export class AppComponent<P = object, S = object> extends ScopedAntiHookComponent<P, S> {
  /** Translates into the chosen language; the window is drawn anew when it changes. */
  protected translate(key: string, values?: Record<string, unknown>): string {
    const { language } = this.resolve(settingsToken).getData();
    return i18next.t(key, { ...values, lng: language });
  }
}
