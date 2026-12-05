"use client";
import type { Routine } from "../lib/types";
import { timetable } from "../lib/week";
import ActivityPicture from "./ActivityPicture";
import { usePackView } from "./PackContext";

/**
 * The day as a simple list: what is NOW, what is NEXT and the rest of the day.
 * variant "preview" is the parent/teacher view (no state badges); "child" shows Now / Next / Done.
 */
export default function Timetable({
  routine,
  index = 0,
  variant = "child",
  label = "Today's plan",
}: {
  routine: Routine;
  index?: number;
  variant?: "preview" | "child";
  label?: string;
}) {
  const rows = timetable(routine);
  const view = usePackView();
  if (!rows.length) return null;
  return (
    <ol className={`timetable timetable-${variant}`} aria-label={label}>
      {rows.map(({ step, index: i, start }) => {
        const state =
          variant === "preview" ? "" : i < index ? "done" : i === index ? "now" : i === index + 1 ? "next" : "later";
        const v = view(step, routine.steps);
        return (
          <li
            key={step.id}
            className={`tt-row ${state ? `is-${state}` : ""} ${step.lesson ? "is-lesson" : ""}`}
            aria-current={state === "now" ? "step" : undefined}
          >
            {start && <span className="tt-time">{start}</span>}
            <ActivityPicture card={step} size={44} />
            <span className="tt-main">
              <strong className="tt-label">{v.title}</strong>
              {(v.sub || step.minutes > 0) && (
                <span className="tt-sub">
                  {v.sub}
                  {v.sub && step.minutes > 0 ? " · " : ""}
                  {step.minutes > 0 ? `${step.minutes} min` : ""}
                </span>
              )}
            </span>
            {state === "now" && <span className="tt-badge">Now</span>}
            {state === "next" && <span className="tt-badge tt-badge-next">Next</span>}
            {state === "done" && (
              <span className="tt-badge tt-badge-done" aria-label="Done">
                ✓
              </span>
            )}
            {v.href && state === "now" && (
              <a className="btn btn-primary btn-sm tt-start" href={v.href}>
                Start lesson
              </a>
            )}
          </li>
        );
      })}
    </ol>
  );
}