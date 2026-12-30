export type Command =
  | { name: 'back' | 'forward' | 'up' | 'refresh' | 'copy' | 'cut' | 'paste' | 'editPath' }
  | { name: 'saveProject' | 'search' | 'filter' }
  | { name: 'newTab' | 'closeTab' | 'nextTab' | 'previousTab' | 'toggleSidebar' | 'toggleHidden' }
  | { name: 'split' | 'otherPane' }
  | { name: 'tab'; index: number };

export interface KeyPress {
  key: string;
  code: string;
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
}
