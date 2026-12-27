import { bind } from '@react-carburetor/core';
import { createRef, type ChangeEvent, type KeyboardEvent } from 'react';
import { expandHome } from '#src/logic/files/paths/expandHome.ts';
import { normalizePath } from '#src/native/desktop/normalizePath.ts';
import { appToken } from '#src/stores/app/appToken.ts';
import { placesToken } from '#src/stores/places/placesToken.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';

/** The field a path is typed into; `Enter` goes there, `Escape` leaves. */
export class PathField extends AppComponent<{ pane: number; path: string }, { text: string }> {
  private readonly input = createRef<HTMLInputElement>();
  state = { text: this.props.path };

  /** Draws the field. */
  render() {
    return (
      <input ref={this.input} type="text" dir="auto" aria-label={this.translate('location')} value={this.state.text}
        className="path-field" onChange={this.change} onBlur={this.resolve(appToken).endEdit} onKeyDown={this.press} />
    );
  }

  /** Selects the whole path to be typed over. */
  componentDidMount(): void {
    super.componentDidMount();
    this.input.current?.select();
  }

  /** Takes what is typed. */
  @bind
  private change(event: ChangeEvent<HTMLInputElement>): void {
    this.setState({ text: event.target.value });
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
    const expanded = expandHome(this.state.text, this.resolve(placesToken).home() ?? '');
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
