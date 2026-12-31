import { bind } from '@react-carburetor/core';
import { createRef, type KeyboardEvent, type MouseEvent } from 'react';
import type { Operation } from '#src/logic/files/paste/types.ts';
import { toRootedPath } from '#src/logic/files/paths/os/toRootedPath.ts';
import { toUnixPath } from '#src/logic/files/paths/os/toUnixPath.ts';
import { toWindowsPath } from '#src/logic/files/paths/os/toWindowsPath.ts';
import { parentOf } from '#src/logic/files/paths/parentOf.ts';
import { copyText } from '#src/native/copyText.ts';
import { appToken } from '#src/stores/app/appToken.ts';
import type { FolderMenu } from '#src/stores/app/types.ts';
import { settingsToken } from '#src/stores/settings/settingsToken.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { transferToken } from '#src/stores/transfer/transferToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';

/** The actions in their groups. */
const GROUPS: readonly (readonly string[])[] = [
  ['menuWindowsPath', 'menuUnixPath', 'menuRootedPath'],
  ['menuNewTab', 'menuBeside', 'menuSearch', 'menuPin'],
  ['menuNewFolder', 'menuNewFolderEnter'],
  ['menuCopy', 'menuCut', 'menuPaste'],
  ['menuProperties'],
];

/** The actions that copy the path, with the spelling each of them gives. */
const SPELLINGS: Record<string, (path: string) => string> = {
  menuWindowsPath: toWindowsPath,
  menuUnixPath: toUnixPath,
  menuRootedPath: toRootedPath,
};

/** The size the menu takes, to keep it inside the window. */
const WIDTH = 264;
const HEIGHT = 520;

/** What can be done with one folder of the path. */
export class SegmentMenu extends AppComponent<FolderMenu> {
  private readonly box = createRef<HTMLDivElement>();

  /** Draws the menu at the pointer, over a layer that closes it. */
  render() {
    const { x, y, path } = this.props;
    const app = this.resolve(appToken);
    const place = {
      left: Math.max(0, Math.min(x, window.innerWidth - WIDTH)),
      top: Math.max(0, Math.min(y, window.innerHeight - HEIGHT)),
    };
    return (
      <>
        <div role="presentation" className="menu-scrim" onMouseDown={app.uncover} onContextMenu={this.refuse} />
        <div ref={this.box} role="menu" tabIndex={-1} aria-label={path} className="menu-box" style={place}
          onKeyDown={this.step}>
          {GROUPS.map(this.renderGroup)}
        </div>
      </>
    );
  }

  /** The first action takes the keys. */
  componentDidMount(): void {
    super.componentDidMount();
    this.box.current?.querySelector('button')?.focus();
  }

  /** One group of actions, with a line above all but the first. */
  @bind
  private renderGroup(actions: readonly string[], index: number) {
    return (
      <div key={actions[0]} role="presentation" className={index ? 'menu-part' : 'menu-head'}>
        {actions.map(this.renderAction)}
      </div>
    );
  }

  /** One action. */
  @bind
  private renderAction(action: string) {
    const spell = SPELLINGS[action];
    if (spell) return this.renderSpelling(action, spell(this.props.path));
    // A disk is neither copied nor moved.
    const whole = (action === 'menuCopy' || action === 'menuCut') && parentOf(this.props.path) === null;
    return (
      <button key={action} type="button" role="menuitem" className="menu-item" data-action={action} disabled={whole}
        onClick={this.choose}>
        {this.translate(action)}
      </button>
    );
  }

  /** A way to copy the path, with the path as it will be copied. */
  private renderSpelling(action: string, text: string) {
    return (
      <button key={action} type="button" role="menuitem" className="menu-copy" data-action={action} title={text}
        onClick={this.choose}>
        <span className="menu-name">{this.translate(action)}</span>
        <bdi className="menu-hint" dir="ltr">{text}</bdi>
      </button>
    );
  }

  /** The system menu stays away. */
  @bind
  private refuse(event: MouseEvent): void {
    event.preventDefault();
  }

  /** The arrows walk the actions. */
  @bind
  private step(event: KeyboardEvent): void {
    const direction = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
    if (!direction) return;
    event.preventDefault();
    const items = [...(this.box.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? [])];
    const at = items.indexOf(document.activeElement as HTMLButtonElement);
    items[(at + direction + items.length) % items.length]?.focus();
  }

  /** Does the chosen action. */
  @bind
  private choose(event: MouseEvent<HTMLButtonElement>): void {
    const action = event.currentTarget.dataset.action ?? '';
    this.resolve(appToken).uncover();
    const spell = SPELLINGS[action];
    if (spell) this.copyPath(spell(this.props.path));
    else if (action === 'menuNewTab' || action === 'menuBeside') this.open(action === 'menuBeside');
    else if (action === 'menuSearch') this.search();
    else if (action === 'menuPin') this.resolve(settingsToken).pin(this.props.path);
    else if (action === 'menuCopy') this.put('copy');
    else if (action === 'menuCut') this.put('cut');
    else if (action === 'menuPaste') void this.resolve(transferToken).paste(this.props.path);
    else this.ask(action);
  }

  /** Opens a search in the folder. */
  private search(): void {
    this.resolve(tabsToken).openSearch(this.resolve(settingsToken).getData().search, this.props.path);
  }

  /** Puts the path on the clipboard as text. */
  private copyPath(text: string): void {
    void copyText(text).catch(this.resolve(appToken).fail);
  }

  /** Puts the folder itself on the clipboard. */
  private put(operation: Operation): void {
    this.resolve(transferToken).put([this.props.path], operation);
  }

  /** Shows the folder in a new tab or in the pane beside. */
  private open(beside: boolean): void {
    const tabs = this.resolve(tabsToken);
    const pane = tabs.current();
    if (beside) tabs.openBeside(this.props.pane, this.props.path);
    else if (pane) tabs.open(this.props.path, pane);
  }

  /** Opens the dialog of the action. */
  private ask(action: string): void {
    const app = this.resolve(appToken);
    const { path, pane } = this.props;
    if (action === 'menuProperties') app.openDialog({ kind: 'properties', path });
    else app.openDialog({ kind: 'newFolder', parent: path, pane, open: action === 'menuNewFolderEnter' });
  }
}
