import type { Command, KeyPress } from './types.ts';

const ALT: Record<string, Command> = {
  ArrowLeft: { name: 'back' },
  ArrowRight: { name: 'forward' },
  ArrowUp: { name: 'up' },
};

const CONTROL: Record<string, Command> = {
  KeyL: { name: 'editPath' },
  KeyT: { name: 'newTab' },
  KeyW: { name: 'closeTab' },
  KeyB: { name: 'toggleSidebar' },
  KeyH: { name: 'toggleHidden' },
  KeyS: { name: 'saveProject' },
  KeyF: { name: 'search' },
};

/** Keys a text field keeps for itself. */
const EDITING: Record<string, Command> = {
  KeyC: { name: 'copy' },
  KeyX: { name: 'cut' },
  KeyV: { name: 'paste' },
};

/** What `Ctrl` with a key asks for. */
function controlCommand({ key, code, shiftKey }: KeyPress, typing: boolean): Command | null {
  if (key === 'Tab') return { name: shiftKey ? 'previousTab' : 'nextTab' };
  if (/^Digit[1-9]$/.test(code)) return { name: 'tab', index: Number(code.slice(5)) - 1 };
  if (shiftKey && code === 'KeyF') return { name: 'filter' };
  return CONTROL[code] ?? (typing ? null : EDITING[code] ?? null);
}

/** The command a key press stands for; `typing` says that a text field has the focus. */
export function commandOf(press: KeyPress, typing: boolean): Command | null {
  if (press.altKey) return ALT[press.key] ?? null;
  if (press.key === 'F3') return { name: 'split' };
  if (press.key === 'F6') return { name: 'otherPane' };
  if (press.key === 'F5') return { name: 'refresh' };
  if (press.ctrlKey || press.metaKey) return controlCommand(press, typing);
  return press.key === 'Backspace' && !typing ? { name: 'up' } : null;
}
