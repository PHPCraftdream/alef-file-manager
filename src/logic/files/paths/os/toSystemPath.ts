import { toWindowsPath } from './toWindowsPath.ts';

/** A drive letter at the root as Windows writes it. */
function asDrive(_: string, letter: string): string {
  return `${letter.toUpperCase()}:`;
}

/**
 * A typed or pasted path in the spelling of the system: the quotes around it are dropped, and on
 * Windows `D:/a` and `/D/a` both become `D:\a`.
 */
export function toSystemPath(text: string, windows: boolean): string {
  const path = text.trim().replace(/^"(.*)"$/, '$1');
  if (!windows) return path;
  const drive = path.replace(/^\/([A-Za-z])(?=\/|$)/, asDrive);
  if (/^[A-Za-z]:$/.test(drive)) return `${drive}\\`;
  return /^([A-Za-z]:|\/\/|\\\\)/.test(drive) ? toWindowsPath(drive) : drive;
}
