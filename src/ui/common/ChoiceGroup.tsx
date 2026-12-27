import { bind } from '@react-carburetor/core';
import type { ReactNode } from 'react';
import { AppComponent } from './AppComponent.tsx';
import { ChoiceButton } from './ChoiceButton.tsx';
import type { GlyphName } from './Glyph.tsx';

export interface Choice {
  value: string;
  /** A translation key, or the words themselves in a literal group. */
  label: string;
  /** A drawing to show in place of the words. */
  icon?: GlyphName;
}

export interface ChoiceGroupProps {
  legend: string;
  choices: readonly Choice[];
  chosen: readonly string[];
  onChoose: (value: string) => void;
  /** Whether the labels are shown as they are. */
  literal?: boolean;
  /** Whether the group stands in a toolbar. */
  inline?: boolean;
  /** Whether the name of an inline group is left unwritten. */
  bare?: boolean;
  children?: ReactNode;
}

/** Buttons of which the chosen ones stay pressed. */
export class ChoiceGroup extends AppComponent<ChoiceGroupProps> {
  /** Draws the group. */
  render() {
    const { legend, choices, inline, bare, children } = this.props;
    return (
      <fieldset aria-label={legend} className={inline ? 'view-group' : 'language-bar'}>
        {inline && !bare && <span aria-hidden="true" className="group-label">{legend}</span>}
        {choices.map(this.renderChoice)}
        {children}
      </fieldset>
    );
  }

  /** One button of the group. */
  @bind
  private renderChoice({ value, label, icon }: Choice) {
    const { chosen, literal, onChoose } = this.props;
    return (
      <ChoiceButton key={value} value={value} label={literal ? label : this.translate(label)} icon={icon}
        pressed={chosen.includes(value)} onChoose={onChoose} />
    );
  }
}
