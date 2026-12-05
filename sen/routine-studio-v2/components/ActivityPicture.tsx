"use client";
import { useState } from "react";
import type { StepCard } from "../lib/types";
import { categoryFor, iconFor } from "../lib/data";
import { artFor } from "../lib/week";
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
  const [bad, setBad] = useState(false);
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
  // Lesson, pack and marker steps use the same card pictures as the Lessons page (public/art). Missing file: normal icon.
  const art = bad ? null : artFor(card);
  if (art)
    return (
      <span
        className={`ic ic-photo ic-art ${className}`}
        style={{ width: size, height: size }}
        aria-hidden="true"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={art} alt="" onError={() => setBad(true)} />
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