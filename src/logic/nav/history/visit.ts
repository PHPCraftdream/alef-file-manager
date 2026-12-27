import type { History } from './types.ts';

export interface Visit {
  path: string;
  /** The cursor of the folder that is left, so that coming back finds it. */
  leaving: string | null;
  focus?: string | null;
}

/** Goes to a folder; what was ahead is forgotten. */
export function visit(history: History, { path, leaving, focus = null }: Visit): History {
  if (path === history.current.path) return history;
  return {
    back: [...history.back, { path: history.current.path, focus: leaving }].slice(-100),
    current: { path, focus },
    forward: [],
  };
}
