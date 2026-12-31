import { bind } from '@react-carburetor/core';
import type { MouseEvent } from 'react';
import { settingsToken } from '#src/stores/settings/settingsToken.ts';
import { paneOf } from '#src/stores/tabs/paneOf.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { branchKey } from '#src/stores/tree/branchKey.ts';
import { treeToken } from '#src/stores/tree/treeToken.ts';
import type { TreeFolder } from '#src/stores/tree/types.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { Glyph } from '#src/ui/common/Glyph.tsx';

/** How many folders of one branch are listed. */
const SHOWN = 500;

export interface TreeNodeProps {
  root: string;
  path: string;
  label: string;
  depth: number;
  detail?: string;
  pinned?: boolean;
}

/** One folder of the tree with its branch. */
export class TreeNode extends AppComponent<TreeNodeProps> {
  /** Draws the folder and, when open, what is in it. */
  render() {
    const { root, path, label, depth, detail } = this.props;
    const { showHidden } = this.useCarburetor(this.resolve(settingsToken));
    const { expanded, nodes } = this.useCarburetor(this.resolve(treeToken));
    const pane = paneOf(this.useCarburetor(this.resolve(tabsToken)));
    const open = !!expanded[branchKey(root, path)];
    const here = pane?.history.current.path === path;
    return (
      <li className="tree-item">
        <div className="tree-row" data-active={here} style={{ paddingInlineStart: depth * 12 }}>
          <button type="button" className="tree-toggle" aria-expanded={open} onClick={this.toggle}
            aria-label={this.translate(open ? 'collapse' : 'expand', { name: label })}>
            <Glyph icon={open ? 'open' : 'closed'} />
          </button>
          <button type="button" className="tree-link" title={path} aria-current={here ? 'page' : undefined}
            onClick={this.go} onAuxClick={this.aside}>
            <bdi className="tree-label">{label}</bdi>
            {detail && <span className="tree-detail">{detail}</span>}
          </button>
          {this.renderUnpin()}
        </div>
        {open && nodes[path] && this.renderBranch(nodes[path].folders, showHidden)}
      </li>
    );
  }

  /** The way to take a kept folder out of the tree. */
  private renderUnpin() {
    if (!this.props.pinned) return null;
    return (
      <button type="button" className="tree-unpin" onClick={this.unpin}
        aria-label={this.translate('unpin', { name: this.props.label })}>
        <Glyph icon="close" />
      </button>
    );
  }

  /** The folders inside, hidden ones only when asked for. */
  private renderBranch(folders: readonly TreeFolder[], showHidden: boolean) {
    const items = [];
    for (let at = 0; at < folders.length && items.length < SHOWN; at++) {
      const { name, path, hidden } = folders[at];
      if (hidden && !showHidden) continue;
      items.push(
        <TreeNode key={path} root={this.props.root} path={path} label={name} depth={this.props.depth + 1} />,
      );
    }
    return <ul className="tree-list">{items}</ul>;
  }

  /** Opens or closes the branch. */
  @bind
  private toggle(): void {
    this.resolve(treeToken).toggle(this.props.root, this.props.path);
  }

  /** Shows the folder; with `Ctrl` in a new tab. */
  @bind
  private go(event: MouseEvent): void {
    const { path } = this.props;
    const tabs = this.resolve(tabsToken);
    const tab = tabs.current();
    // From a page there is no list to change: the visit opens a tab.
    if (tab && (event.ctrlKey || event.metaKey)) tabs.open(path, tab);
    else tabs.visit(path);
  }

  /** The middle button opens a new tab behind. */
  @bind
  private aside(event: MouseEvent): void {
    const tabs = this.resolve(tabsToken);
    const tab = tabs.current();
    if (event.button === 1 && tab) tabs.open(this.props.path, tab, false);
  }

  /** Takes the folder out of the kept ones. */
  @bind
  private unpin(): void {
    this.resolve(settingsToken).unpin(this.props.path);
  }
}
