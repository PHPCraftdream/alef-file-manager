import { bind } from '@react-carburetor/core';
import { createRef, type ChangeEvent, type FormEvent } from 'react';
import { createFolder } from '#src/native/createFolder.ts';
import { errorCode } from '#src/native/desktop/errorCode.ts';
import { appToken } from '#src/stores/app/appToken.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';

export interface NewFolderProps {
  parent: string;
  pane: number;
  /** Whether the new folder is opened. */
  enter: boolean;
}

/** Asks the name of a folder to make. */
export class NewFolderDialog extends AppComponent<NewFolderProps, { name: string | null }> {
  private readonly input = createRef<HTMLInputElement>();
  /** `null` until something is typed: the stores, and so the words, are not there at construction. */
  state: { name: string | null } = { name: null };

  /** Draws the field and the two ways out. */
  render() {
    const name = this.named();
    return (
      <div className="dialog-layer">
        {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- Servo lays a `dialog` out by its own rules */}
        <form role="dialog" aria-label={this.translate('menuNewFolder')} className="dialog-box" onSubmit={this.make}>
          <p className="dialog-title">{this.translate(this.props.enter ? 'menuNewFolderEnter' : 'menuNewFolder')}</p>
          <bdi className="dialog-note">{this.props.parent}</bdi>
          <input ref={this.input} type="text" dir="auto" aria-label={this.translate('name')} value={name}
            className="dialog-field" onChange={this.change} />
          <div className="dialog-actions">
            <button type="button" className="action-button" onClick={this.resolve(appToken).uncover}>
              {this.translate('cancel')}
            </button>
            <button type="submit" className="main-button" disabled={!name.trim()}>{this.translate('create')}</button>
          </div>
        </form>
      </div>
    );
  }

  /** Selects the proposed name to be typed over. */
  componentDidMount(): void {
    super.componentDidMount();
    this.input.current?.select();
  }

  /** The typed name, or the proposed one. */
  private named(): string {
    return this.state.name ?? this.translate('newFolderName');
  }

  /** Takes what is typed. */
  @bind
  private change(event: ChangeEvent<HTMLInputElement>): void {
    this.setState({ name: event.target.value });
  }

  /** Makes the folder and, when asked to, shows it. */
  @bind
  private make(event: FormEvent): void {
    event.preventDefault();
    const name = this.named().trim();
    if (!name) return;
    this.resolve(appToken).uncover();
    void createFolder(this.props.parent, name).then(this.made).catch(this.refused);
  }

  /** The folder is there. */
  @bind
  private made(path: string): void {
    if (!this.props.enter) return;
    const tabs = this.resolve(tabsToken);
    tabs.focus(this.props.pane);
    tabs.visit(path);
  }

  /** The folder could not be made. */
  @bind
  private refused(failure: unknown): void {
    this.resolve(appToken).notify('transferFailed', errorCode(failure));
  }
}
