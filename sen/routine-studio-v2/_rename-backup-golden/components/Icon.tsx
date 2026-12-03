import { ICONS, CATEGORY_COLOURS } from "../lib/icons";

interface IconProps {
  name: string;
  category?: string;
  size?: number | string;
  label?: string;
  className?: string;
  plain?: boolean;
}

/** One picture from the Ready Steady Routines set, on its soft category tile. */
export default function Icon({
  name,
  category = "mine",
  size = 48,
  label,
  className = "",
  plain,
}: IconProps) {
  const colours = CATEGORY_COLOURS[category] ?? CATEGORY_COLOURS.mine;
  const markup = ICONS[name] ?? ICONS.star;
  const style = {
    "--ic-tile": colours.tile,
    "--ic-accent": colours.accent,
    width: size,
    height: size,
  } as React.CSSProperties;
  return (
    <span
      className={`ic ${plain ? "ic-plain" : ""} ${className}`}
      style={style}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <svg viewBox="0 0 48 48" dangerouslySetInnerHTML={{ __html: markup }} />
    </span>
  );
}
