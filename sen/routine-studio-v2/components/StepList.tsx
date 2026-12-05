"use client";
import { useState } from "react";
import type { StepCard } from "../lib/types";
import { timetable } from "../lib/week";
import { usePackView } from "./PackContext";
import ActivityPicture from "./ActivityPicture";
import MinutesSelect from "./MinutesSelect";

export interface StepActions {
  onRemove: (i: number) => void;
  onMove: (i: number, d: -1 | 1) => void;
  onMinutes: (i: number, m: number) => void;
  /** Drag and drop. The up and down buttons remain for keyboard and touch. */
  onReorder?: (from: number, to: number) => void;
}

export default function StepList({
  steps,
  lastAdded,
  ...a
}: StepActions & { steps: StepCard[]; lastAdded?: string }) {
  const times = timetable({ steps });
  const view = usePackView();
  const [drag, setDrag] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  if (!steps.length)
    return (
      <div className="empty-state">
        <div className="empty-art" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <h3>Nothing planned for this day yet</h3>
        <p>
          Tap a picture in the library to add a step, or add a lesson. You can
          also copy another day from Plan the week.
        </p>
      </div>
    );
  return (
    <ol className="step-list">
      {steps.map((step, i) => {
        const at = times[i]?.start;
        return (
        <li
          key={step.id}
          className={`step-row ${lastAdded === step.id ? "is-new" : ""} ${drag === i ? "is-dragging" : ""} ${over === i && drag !== null && drag !== i ? "is-over" : ""}`}
          draggable={!!a.onReorder}
          onDragStart={(e) => {
            setDrag(i);
            e.dataTransfer.effectAllowed = "move";
            e.dataTransfer.setData("text/plain", String(i));
          }}
          onDragOver={(e) => {
            if (drag === null) return;
            e.preventDefault();
            setOver(i);
          }}
          onDrop={(e) => {
            e.preventDefault();
            if (drag !== null && drag !== i) a.onReorder?.(drag, i);
            setDrag(null);
            setOver(null);
          }}
          onDragEnd={() => {
            setDrag(null);
            setOver(null);
          }}
        >
          <span className="step-num" aria-hidden="true">
            {i + 1}
          </span>
          <ActivityPicture card={step} size={52} />
          <span className="step-label">
            {at && <small className="step-time">{at}</small>}
            {step.label}
            {(step.lesson || step.pack) && (
              <small className="step-tag">
                {step.pack
                  ? `Next lesson each day${view(step, steps).ready ? ` · today: ${view(step, steps).title} (${view(step, steps).sub})` : ""}`
                  : `Pinned lesson · ${view(step, steps).sub}`}
              </small>
            )}
          </span>
          <MinutesSelect
            value={step.minutes}
            label={step.label}
            onChange={(m) => a.onMinutes(i, m)}
          />
          <div className="row-actions">
            <button
              className="icon-btn"
              disabled={i === 0}
              aria-label={`Move ${step.label} up`}
              title="Move up"
              onClick={() => a.onMove(i, -1)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="ui-ic">
                <path d="M12 19V5M6 11l6-6 6 6" />
              </svg>
            </button>
            <button
              className="icon-btn"
              disabled={i === steps.length - 1}
              aria-label={`Move ${step.label} down`}
              title="Move down"
              onClick={() => a.onMove(i, 1)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="ui-ic">
                <path d="M12 5v14M6 13l6 6 6-6" />
              </svg>
            </button>
            <button
              className="icon-btn remove"
              aria-label={`Remove ${step.label}`}
              title="Remove"
              onClick={() => a.onRemove(i)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="ui-ic">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
        </li>
        );
      })}
    </ol>
  );
}
