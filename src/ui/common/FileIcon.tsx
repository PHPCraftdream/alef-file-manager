import { bind } from '@react-carburetor/core';
import type { EntryKind } from '#src/logic/files/entries/types.ts';
import { iconKey } from '#src/logic/files/icons/iconKey.ts';
import { iconToken } from '#src/stores/app/iconToken.ts';
import { AppComponent } from './AppComponent.tsx';

export interface FileIconProps {
  kind: EntryKind;
  name: string;
  large: boolean;
}

/** The system icon of an entry, asked for while it is on screen. */
export class FileIcon extends AppComponent<FileIconProps> {
  /** Draws the icon or the place it will take. */
  render() {
    const url = this.useCarburetor(this.resolve(iconToken)).urls[this.key()];
    const { large } = this.props;
    if (!url) return <span aria-hidden="true" className={large ? 'big-blank' : 'small-blank'} />;
    return <img src={url} alt="" className={large ? 'big-icon' : 'small-icon'} />;
  }

  /** Wishes the icon for as long as this entry is shown. */
  protected useEffects(): void {
    this.useEffect('want', this.want, [this.props.kind, this.props.name, this.props.large]);
  }

  /** The key the icon is cached under. */
  private key(): string {
    const { kind, name, large } = this.props;
    return `${large ? 64 : 32}|${iconKey({ kind, name })}`;
  }

  /** Asks the store; the returned function withdraws the wish. */
  @bind
  private want(): () => void {
    return this.resolve(iconToken).want(this.key());
  }
}
