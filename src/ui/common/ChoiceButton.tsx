import { AntiHookComponent, bind } from '@react-carburetor/core';
import { Glyph, type GlyphName } from './Glyph.tsx';

export interface ChoiceButtonProps {
  value: string;
  label: string;
  icon?: GlyphName;
  pressed: boolean;
  onChoose: (value: string) => void;
}

/** One of the choices of a group; the chosen one stays pressed. */
export class ChoiceButton extends AntiHookComponent<ChoiceButtonProps> {
  /** Draws the button. */
  render() {
    const { label, icon, pressed } = this.props;
    return (
      <button type="button" className="choice-button" aria-pressed={pressed} onClick={this.choose}
        aria-label={icon ? label : undefined} title={icon ? label : undefined}>
        {icon ? <Glyph icon={icon} /> : label}
      </button>
    );
  }

  /** Tells which choice was made. */
  @bind
  private choose(): void {
    this.props.onChoose(this.props.value);
  }
}
