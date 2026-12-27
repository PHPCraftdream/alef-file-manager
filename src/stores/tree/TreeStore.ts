import { Carburetor } from '@react-carburetor/core';
import type { Entry } from '#src/logic/files/entries/types.ts';
import { crumbs } from '#src/logic/files/paths/crumbs.ts';
import { isWithin } from '#src/logic/files/paths/isWithin.ts';
import { readFolder } from '#src/native/fs/readFolder.ts';
import { branchKey } from './branchKey.ts';
import { foldersOf } from './foldersOf.ts';
import type { TreeNodeState, TreeState } from './types.ts';

/** Opens or closes a branch. */
function spread(draft: TreeState, key: string, open: boolean): void {
  draft.expanded[key] = open;
}

/** Takes what a folder holds. */
function grow(draft: TreeState, path: string, node: TreeNodeState): void {
  draft.nodes[path] = node;
}

/** The folder tree: which branches are open and what they hold. */
export class TreeStore extends Carburetor<TreeState> {
  /** Starts closed. */
  constructor() {
    super({ expanded: {}, nodes: {} });
  }

  /** Opens a closed branch and closes an open one. */
  toggle(root: string, path: string): void {
    const key = branchKey(root, path);
    const open = !this.data.expanded[key];
    this.update(spread, key, open);
    if (open) void this.load(path);
  }

  /** Opens the branches from the root down to the parent of the path. */
  reveal(root: string, path: string): void {
    for (const crumb of crumbs(path).slice(0, -1)) {
      if (!isWithin(crumb.path, root)) continue;
      const key = branchKey(root, crumb.path === root ? root : crumb.path);
      if (this.data.expanded[key]) continue;
      this.update(spread, key, true);
      void this.load(crumb.path);
    }
  }

  /** Brings a branch up to date with a folder that was just read. */
  adopt(path: string, entries: readonly Entry[]): void {
    if (this.data.nodes[path]) this.update(grow, path, { status: 'ready', folders: foldersOf(entries) });
  }

  /** Reads every opened folder again. */
  refresh(): void {
    for (const path of Object.keys(this.data.nodes)) void this.load(path);
  }

  /** Reads the folders inside the path. */
  private async load(path: string): Promise<void> {
    const known = this.data.nodes[path];
    if (known?.status === 'loading') return;
    this.update(grow, path, { status: 'loading', folders: known?.folders ?? [] });
    const entries: Entry[] = [];
    try {
      for await (const entry of readFolder(path, this.signal)) entries.push(entry);
      this.update(grow, path, { status: 'ready', folders: foldersOf(entries) });
    } catch {
      if (!this.signal.aborted) this.update(grow, path, { status: 'error', folders: [] });
    }
  }
}
