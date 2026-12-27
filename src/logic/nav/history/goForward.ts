import type { History } from './types.ts';

/** One folder forward; `leaving` is the cursor of the folder that is left. */
export function goForward(history: History, leaving: string | null): History {
  const [target, ...forward] = history.forward;
  if (!target) return history;
  return { back: [...history.back, { path: history.current.path, focus: leaving }], current: target, forward };
}
