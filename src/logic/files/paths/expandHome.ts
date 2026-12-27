/** What the user typed into the path field, with `~` for the home folder. */
export function expandHome(input: string, home: string): string {
  const text = input.trim();
  if (text === '~') return home;
  return /^~[\\/]/.test(text) && home ? home + text.slice(1) : text;
}
