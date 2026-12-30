/** The form names are compared in: without case, with ё next to е. */
export function foldName(text: string): string {
  return text.toLowerCase().replaceAll('ё', 'е');
}
