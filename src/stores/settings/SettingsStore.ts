import { Carburetor, bind } from '@react-carburetor/core';
import { copyHalves } from '#src/logic/view/style/copyHalves.ts';
import { copyStyle } from '#src/logic/view/style/copyStyle.ts';
import type { Half, Style, Styled } from '#src/logic/view/style/types.ts';
import { loadPreferences } from '#src/native/prefs/loadPreferences.ts';
import { savePreference } from '#src/native/prefs/savePreference.ts';
import type { Look } from '#src/stores/tabs/types.ts';
import { defaultSettings } from './defaultSettings.ts';
import { restoreSettings } from './restoreSettings.ts';
import type { Settings, Switch } from './types.ts';

/** Writes one setting. */
function assign<K extends keyof Settings>(draft: Settings, key: K, value: Settings[K]): void {
  draft[key] = value;
}

/** Takes every setting at once. */
function replace(draft: Settings, settings: Settings): void {
  Object.assign(draft, settings);
}

/** What the user chose; every change is saved. */
export class SettingsStore extends Carburetor<Settings, { failed: unknown }> {
  /** Starts from the defaults. */
  constructor() {
    super(defaultSettings());
  }

  /** Reads what was saved; a failure leaves the defaults and is reported. */
  async load(): Promise<void> {
    try {
      const saved = await loadPreferences(Object.keys(defaultSettings()));
      this.update(replace, restoreSettings(saved, defaultSettings()));
    } catch (failure) {
      this.report(failure);
    }
  }

  /** Changes one setting. */
  change<K extends keyof Settings>(key: K, value: Settings[K]): void {
    this.update(assign, key, value);
    void savePreference(key, value).catch(this.report);
  }

  /** Remembers for the tabs to come what was just chosen for a list or for a half of it. */
  keep(key: keyof Style, look: Styled, part: Half | 'all'): void {
    if (part !== 'all') this.change('halves', copyHalves(look.halves));
    else if (key === 'sort') this.change(key, { ...look.sort });
    else if (key === 'view') this.change(key, look.view);
    else this.change(key, look.group);
  }

  /** Remembers for the searches to come how the results of one are shown. */
  keepSearch(look: Look): void {
    this.change('search', { ...copyStyle(look), halves: copyHalves(look.halves), parts: look.parts });
  }

  /** Turns a switch over. */
  toggle(key: Switch): void {
    this.change(key, !this.data[key]);
  }

  /** Keeps a folder in the tree. */
  pin(path: string): void {
    if (!this.data.pinned.includes(path)) this.change('pinned', [...this.data.pinned, path]);
  }

  /** Takes a folder out of the tree. */
  unpin(path: string): void {
    this.change('pinned', this.data.pinned.filter((pinned) => pinned !== path));
  }

  /** Passes a failure on. */
  @bind
  private report(failure: unknown): void {
    this.emit('failed', failure);
  }
}
