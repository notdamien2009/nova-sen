import type { StepCard } from "../lib/types";
import ActivityPicture from "./ActivityPicture";
import MinutesSelect from "./MinutesSelect";

export interface StepActions {
  onRemove: (i: number) => void;
  onMove: (i: number, d: -1 | 1) => void;
  onMinutes: (i: number, m: number) => void;
}

export default function StepList({
  steps,
  lastAdded,
  ...a
}: StepActions & { steps: StepCard[]; lastAdded?: string }) {
  if (!steps.length)
    return (
      <div className="empty-state">
        <div className="empty-art" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <h3>Your routine is empty</h3>
        <p>
          Pick a routine above, or tap pictures in the library to add your first
          step.
        </p>
      </div>
    );
  return (
    <ol className="step-list">
      {steps.map((step, i) => (
        <li
          key={step.id}
          className={`step-row ${lastAdded === step.id ? "is-new" : ""}`}
        >
          <span className="step-num" aria-hidden="true">
            {i + 1}
          </span>
          <ActivityPicture card={step} size={52} />
          <span className="step-label">{step.label}</span>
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
      ))}
    </ol>
  );
}
