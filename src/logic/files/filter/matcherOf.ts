import { foldName } from '#src/logic/files/entries/foldName.ts';

/** The mask as an expression over the whole name: `*` is any run of characters, `?` is any one. */
function maskOf(text: string): RegExp {
  const literal = text.replaceAll(/[\\^$.+()[\]{}|/-]/g, String.raw`\$&`);
  return new RegExp(`^${literal.replaceAll(/\*+/g, '.*').replaceAll('?', '.')}$`, 's');
}

/**
 * Tells the names a filter lets through: those with every typed word in them, or those that fit a mask when
 * the filter has `*` or `?`. `null` for a filter that hides nothing.
 */
export function matcherOf(filter: string | undefined): ((name: string) => boolean) | null {
  const text = foldName(filter ?? '').trim();
  if (!text) return null;
  if (/[*?]/.test(text)) {
    const mask = maskOf(text);
    return (name) => mask.test(foldName(name));
  }
  const words = text.split(/\s+/);
  return (name) => {
    const folded = foldName(name);
    return words.every((word) => folded.includes(word));
  };
}
