import { clipboard } from '@alef-runtime/api/clipboard';

/** Puts text on the clipboard. */
export function copyText(text: string): Promise<void> {
  return clipboard.writeText(text);
}
