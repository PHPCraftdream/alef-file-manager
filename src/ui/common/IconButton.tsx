import { Glyph, type GlyphName } from './Glyph.tsx';

export interface IconButtonProps {
  icon: GlyphName;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}

/** A button that shows a drawing and names itself to assistive tools. */
export function IconButton({ icon, label, onClick, disabled }: IconButtonProps) {
  return (
    <button type="button" className="tool-button" aria-label={label} title={label} disabled={disabled}
      onClick={onClick}>
      <Glyph icon={icon} />
    </button>
  );
}
