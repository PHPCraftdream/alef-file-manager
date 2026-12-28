/** The typed name without what a file system refuses; empty when nothing is left. */
export function fileName(typed: string): string {
  return typed.replace(/[<>:"/\\|?*\p{Cc}]/gu, '').replace(/[. ]+$/, '').trim().slice(0, 100);
}
