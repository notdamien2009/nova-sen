"use client";
import type { DayKey, Routine, Workspace } from "../lib/types";
import { DAY_KEYS, DAY_LABELS, summary } from "../lib/week";
import Icon from "./Icon";
import { categoryFor, iconFor } from "../lib/data";
import Timetable from "./Timetable";

interface Props {
  week: Workspace["week"];
  activeDay?: DayKey;
  today: DayKey;
  routine: Routine;
  note: string | null;
  onSelect: (d: DayKey) => void;
  onSameAsYesterday: () => void;
  onCopyWeekdays: () => void;
  onCopyAll: () => void;
  onClear: () => void;
  onStartTime: (t: string) => void;
  /** No button for this any more; kept optional so callers need no change. */
  onSetup?: () => void;
  onPreview: () => void;
  /** In the week grid the day chips and the optional row times live in the grid itself. */
  grid?: boolean;
}

export default function WeekPlanner(p: Props) {
  const day = p.activeDay;
  const empty = p.routine.steps.length === 0;
  return (
    <section className="panel week-panel" aria-labelledby="week-title">
      <div className="panel-head">
        <div>
          <span className="eyebrow">Your week</span>
          <h2 id="week-title">Plan the week</h2>
        </div>
      </div>
      <p className="muted small week-hint">
        {p.grid ? "Drag tiles from the sides into the week. Pick a day, then copy it to fill the rest of the week." : "Tap a day, then add steps and lessons below. Use the copy buttons to fill the rest of the week."}
      </p>
      {!p.grid && (
      <div className="week-strip" role="group" aria-label="Days of the week">
        {DAY_KEYS.map((d) => {
          const r = d === day ? p.routine : p.week?.[d];
          const s = summary(r);
          const label = `${DAY_LABELS[d].long}${d === p.today ? ", today" : ""}, ${s.count ? `${s.count} ${s.count === 1 ? "step" : "steps"}` : "nothing planned"}`;
          return (
            <button
              key={d}
              type="button"
              className={`week-day ${d === p.today ? "is-today" : ""}`}
              aria-pressed={d === day}
              aria-current={d === p.today ? "date" : undefined}
              aria-label={label}
              onClick={() => p.onSelect(d)}
            >
              <span className="week-day-name">{DAY_LABELS[d].short}</span>
              {d === p.today && <span className="week-today">Today</span>}
              <span className="week-icons" aria-hidden="true">
                {s.first.map((c) => (
                  <Icon key={c.id} name={iconFor(c)} category={categoryFor(c)} size={22} />
                ))}
              </span>
              <span className="week-count" aria-hidden="true">
                {s.count ? `${s.count} ${s.count === 1 ? "step" : "steps"}` : "Empty"}
              </span>
            </button>
          );
        })}
      </div>
      )}
      {day && (
        <>
          <div className="week-actions" role="group" aria-label={`Copy ${DAY_LABELS[day].long}`}>
            <button type="button" className="btn btn-soft btn-sm" disabled={empty} onClick={p.onSameAsYesterday}>
              Same as yesterday
            </button>
            <button type="button" className="btn btn-soft btn-sm" disabled={empty} onClick={p.onCopyWeekdays}>
              Copy to Mon–Fri
            </button>
            <button type="button" className="btn btn-soft btn-sm" disabled={empty} onClick={p.onCopyAll}>
              Copy to all days
            </button>
            <button type="button" className="btn btn-ghost btn-sm" disabled={empty} onClick={p.onClear}>
              Clear {DAY_LABELS[day].long}
            </button>
          </div>
          <div className="week-meta">
            {!p.grid && (
            <label className="week-start">
              <span>{DAY_LABELS[day].long} starts at</span>
              <input
                type="time"
                value={p.routine.startTime ?? ""}
                onChange={(e) => p.onStartTime(e.target.value)}
                aria-label={`Start time for ${DAY_LABELS[day].long}`}
              />
            </label>
            )}
            <button type="button" className="btn btn-primary btn-sm" disabled={empty} onClick={p.onPreview}>
              Preview child&rsquo;s view
            </button>
          </div>
          {p.note && (
            <p className="week-status" role="status">
              {p.note}
            </p>
          )}
          {!empty && (
            <details className="lib-cat week-preview">
              <summary>What your child will see on {DAY_LABELS[day].long}</summary>
              <Timetable routine={p.routine} variant="preview" label={`${DAY_LABELS[day].long} timetable`} />
            </details>
          )}
        </>
      )}
    </section>
  );
}