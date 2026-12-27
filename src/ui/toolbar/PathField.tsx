import { bind } from '@react-carburetor/core';
import { createRef, type ChangeEvent, type KeyboardEvent } from 'react';
import { expandHome } from '#src/logic/files/paths/expandHome.ts';
import { isWindows } from '#src/logic/files/paths/os/isWindows.ts';
import { toSystemPath } from '#src/logic/files/paths/os/toSystemPath.ts';
import { normalizePath } from '#src/native/desktop/normalizePath.ts';
import { appToken } from '#src/stores/app/appToken.ts';
import { placesToken } from '#src/stores/places/placesToken.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';

/** The field a path is typed into; `Enter` goes there, `Escape` leaves. */
export class PathField extends AppComponent<{ pane: number; path: string }, { text: string }> {
  private readonly input = createRef<HTMLInputElement>();
  /** Whether the next change of the text comes from the clipboard. */
  private pasted = false;
  state = { text: this.props.path };

  /** Draws the field. */
  render() {
    return (
      <input ref={this.input} type="text" dir="auto" aria-label={this.translate('location')} value={this.state.text}
        className="path-field" onChange={this.change} onPaste={this.paste}
        onBlur={this.resolve(appToken).endEdit} onKeyDown={this.press} />
    );
  }

  /** Selects the whole path to be typed over. */
  componentDidMount(): void {
    super.componentDidMount();
    this.input.current?.select();
  }

  /** Something is being pasted. */
  @bind
  private paste(): void {
    this.pasted = true;
  }

  /** Takes what is typed; what is pasted is rewritten in the spelling of the system at once. */
  @bind
  private change(event: ChangeEvent<HTMLInputElement>): void {
    const { value } = event.target;
    this.setState({ text: this.pasted ? this.spelled(value) : value });
    this.pasted = false;
  }

  /** The text as the system of the shown folder writes paths. */
  private spelled(text: string): string {
    return toSystemPath(text, isWindows(this.props.path));
  }

  /** Goes or leaves. */
  @bind
  private press(event: KeyboardEvent): void {
    if (event.key === 'Enter') this.go();
    else if (event.key === 'Escape') this.resolve(appToken).endEdit();
  }

  /** Goes to the typed path under its canonical spelling. */
  private go(): void {
    const app = this.resolve(appToken);
    const expanded = expandHome(this.spelled(this.state.text), this.resolve(placesToken).home() ?? '');
    app.endEdit();
    if (expanded) void normalizePath(expanded).then(this.visit).catch(app.fail);
  }

  /** Shows the folder in the pane. */
  @bind
  private visit(path: string): void {
    const tabs = this.resolve(tabsToken);
    tabs.focus(this.props.pane);
    tabs.visit(path);
  }
}
