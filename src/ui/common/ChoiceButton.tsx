import { AntiHookComponent, bind } from '@react-carburetor/core';

export interface ChoiceButtonProps {
  value: string;
  label: string;
  pressed: boolean;
  onChoose: (value: string) => void;
}

/** One of the choices of a group; the chosen one stays pressed. */
export class ChoiceButton extends AntiHookComponent<ChoiceButtonProps> {
  /** Draws the button. */
  render() {
    const { label, pressed } = this.props;
    return (
      <button type="button" className="choice-button" aria-pressed={pressed} onClick={this.choose}>
        {label}
      </button>
    );
  }

  /** Tells which choice was made. */
  @bind
  private choose(): void {
    this.props.onChoose(this.props.value);
  }
}
