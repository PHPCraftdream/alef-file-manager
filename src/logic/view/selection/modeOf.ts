import type { ModifierKeys, SelectMode } from './types.ts';

/** What a click or a key does with these modifiers. */
export function modeOf(keys: ModifierKeys): SelectMode {
  const control = keys.ctrlKey || keys.metaKey;
  if (keys.shiftKey) return control ? 'range-add' : 'range';
  return control ? 'toggle' : 'single';
}
