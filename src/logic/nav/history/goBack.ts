import type { History } from './types.ts';

/** One folder back; `leaving` is the cursor of the folder that is left. */
export function goBack(history: History, leaving: string | null): History {
  const target = history.back.at(-1);
  if (!target) return history;
  return {
    back: history.back.slice(0, -1),
    current: target,
    forward: [{ path: history.current.path, focus: leaving }, ...history.forward],
  };
}
