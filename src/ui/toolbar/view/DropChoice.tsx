import { bind } from '@react-carburetor/core';
import { createRef, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import type { Choice } from '#src/ui/common/ChoiceGroup.tsx';
import { Glyph, type GlyphName } from '#src/ui/common/Glyph.tsx';

export interface DropChoiceProps {
  legend: string;
  choices: readonly Choice[];
  chosen: string;
  onChoose: (value: string) => void;
  /** A drawing that says what is chosen here, before the chosen words. */
  mark?: GlyphName;
  /** Whether the list opens towards the start, for a group near the end of its bar. */
  end?: boolean;
  children?: ReactNode;
}

/** A group of choices folded into one button that lists them. */
export class DropChoice extends AppComponent<DropChoiceProps, { open: boolean }> {
  private readonly button = createRef<HTMLButtonElement>();
  private readonly list = createRef<HTMLDivElement>();
  /** Whether the list was just asked for and has not taken the keys yet. */
  private opening = false;
  state = { open: false };

  /** Draws the button with what is chosen, and the list while it is open. */
  render() {
    const { legend, choices, chosen, mark, children } = this.props;
    const { open } = this.state;
    let [current] = choices;
    for (const choice of choices) {
      if (choice.value === chosen) current = choice;
    }
    const name = this.translate(current.label);
    return (
      <div role="presentation" className="drop-group" onKeyDown={this.press}>
        <button ref={this.button} type="button" className="drop-button" aria-haspopup="menu" aria-expanded={open}
          aria-label={`${legend}: ${name}`} title={legend} onClick={this.toggle}>
          {mark && <Glyph icon={mark} />}
          {current.icon ? <Glyph icon={current.icon} /> : <span>{name}</span>}
          <Glyph icon="open" />
        </button>
        {children}
        {open && this.renderList()}
      </div>
    );
  }

  /** The list under the button, over a layer that closes it. */
  private renderList() {
    const { legend, choices, end } = this.props;
    return (
      <>
        <div role="presentation" className="menu-scrim" onMouseDown={this.close} />
        <div ref={this.list} role="menu" tabIndex={-1} aria-label={legend} className={end ? 'drop-end' : 'drop-menu'}>
          {choices.map(this.renderChoice)}
        </div>
      </>
    );
  }

  /** One line of the list. */
  @bind
  private renderChoice({ value, label, icon }: Choice) {
    return (
      <button key={value} type="button" role="menuitemradio" aria-checked={value === this.props.chosen}
        className="drop-item" data-value={value} onClick={this.pick}>
        {icon && <Glyph icon={icon} />}
        <span>{this.translate(label)}</span>
      </button>
    );
  }

  /** The chosen line takes the keys when the list opens. */
  componentDidUpdate(previous: DropChoiceProps): void {
    super.componentDidUpdate(previous);
    if (!this.opening || !this.list.current) return;
    this.opening = false;
    this.list.current.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus();
  }

  /** Opens or closes the list. */
  @bind
  private toggle(): void {
    this.opening = !this.state.open;
    this.setState({ open: this.opening });
  }

  /** Closes the list. */
  @bind
  private close(): void {
    this.setState({ open: false });
  }

  /** Tells which line was taken. */
  @bind
  private pick(event: MouseEvent<HTMLButtonElement>): void {
    this.close();
    this.button.current?.focus();
    this.props.onChoose(event.currentTarget.dataset.value ?? this.props.chosen);
  }

  /** The arrows walk the list; Escape and Tab leave it. */
  @bind
  private press(event: KeyboardEvent): void {
    if (!this.state.open) return;
    if (event.key === 'Tab') return this.close();
    const direction = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
    if (!direction && event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    if (!direction) {
      this.close();
      this.button.current?.focus();
      return;
    }
    const items = [...(this.list.current?.querySelectorAll('button') ?? [])];
    const at = items.indexOf(document.activeElement as HTMLButtonElement);
    items[(at + direction + items.length) % items.length]?.focus();
  }
}
