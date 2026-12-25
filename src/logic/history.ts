export interface Place {
  path: string;
  /** The entry to select when the folder is shown. */
  focus: string | null;
}

export interface History {
  back: readonly Place[];
  current: Place;
  forward: readonly Place[];
}

export const startHistory = (path: string): History => ({ back: [], current: { path, focus: null }, forward: [] });

/** `leaving` is the cursor of the folder that is left, so that coming back finds it. */
export function visit(history: History, path: string, leaving: string | null, focus: string | null = null): History {
  if (path === history.current.path) return history;
  return {
    back: [...history.back, { path: history.current.path, focus: leaving }].slice(-100),
    current: { path, focus },
    forward: [],
  };
}

export function goBack(history: History, leaving: string | null): History {
  const target = history.back.at(-1);
  if (!target) return history;
  return {
    back: history.back.slice(0, -1),
    current: target,
    forward: [{ path: history.current.path, focus: leaving }, ...history.forward],
  };
}

export function goForward(history: History, leaving: string | null): History {
  const [target, ...forward] = history.forward;
  if (!target) return history;
  return { back: [...history.back, { path: history.current.path, focus: leaving }], current: target, forward };
}
