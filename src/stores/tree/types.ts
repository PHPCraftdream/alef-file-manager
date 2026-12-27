export interface TreeFolder {
  name: string;
  path: string;
  hidden: boolean;
}

export interface TreeNodeState {
  status: 'loading' | 'ready' | 'error';
  folders: TreeFolder[];
}

export interface TreeState {
  /** Which branches are open, by root and path. */
  expanded: Record<string, boolean>;
  /** The folders inside each path that was opened. */
  nodes: Record<string, TreeNodeState>;
}
