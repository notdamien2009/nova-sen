import type { StepCard } from "../lib/types";
import { categoryFor, iconFor } from "../lib/data";
import Icon from "./Icon";

export default function ActivityPicture({
  card,
  size = 48,
  className = "",
}: {
  card: StepCard;
  size?: number | string;
  className?: string;
}) {
  if (card.photoDataUrl)
    return (
      <span
        className={`ic ic-photo ${className}`}
        style={{ width: size, height: size }}
        aria-hidden="true"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={card.photoDataUrl} alt="" />
      </span>
    );
  return (
    <Icon
      name={iconFor(card)}
      category={categoryFor(card)}
      size={size}
      className={className}
    />
  );
}
