"use client";
import { useEffect, useRef, useState } from "react";
import type { DayKey, Slot } from "../lib/types";
import { DAY_KEYS, DAY_LABELS, WEEKDAYS, WEEKEND } from "../lib/week";
import { DAY_KINDS, DEFAULT_SLOTS } from "../lib/grid";
import { SLOT_QUICK, findQuick } from "../lib/quick";

export type SetupResult = { kind: string; days: DayKey[]; times: Record<string, string> };

/** "Set up my week" in three steps: what kind of day, which days, then check the rows. Times start blank; a parent sets them if they want them. */
export default function SetupWizard({ onFinish, onClose }: { onFinish: (r: SetupResult) => void; onClose: () => void }) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [kind, setKind] = useState<string>("whole");
  const [days, setDays] = useState<DayKey[]>(DAY_KINDS[0].days);
  const [times, setTimes] = useState<Record<string, string>>({});
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    first.current?.focus();
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);

  const def = DAY_KINDS.find((k) => k.id === kind);
  const pick = (id: string) => {
    setKind(id);
    setDays(DAY_KINDS.find((k) => k.id === id)?.days ?? WEEKDAYS);
  };
  const toggle = (d: DayKey) =>
    setDays((cur) => (cur.includes(d) ? cur.filter((x) => x !== d) : DAY_KEYS.filter((k) => k === d || cur.includes(k))));
  const rows: Slot[] = (def?.slots ?? []).map((id) => DEFAULT_SLOTS.find((s) => s.id === id)!).filter(Boolean);

  return (
    <div className="dialog-backdrop" onClick={onClose}>
      <div className="dialog wizard" role="dialog" aria-modal="true" aria-labelledby="wiz-title" onClick={(e) => e.stopPropagation()}>
        <p className="eyebrow">Step {step} of 3</p>
        <h2 id="wiz-title">
          {step === 1 && "What kind of day?"}
          {step === 2 && "Which days?"}
          {step === 3 && "Check the day"}
        </h2>

        {step === 1 && (
          <>
            <p className="muted small">Pick the closest one. You can drag, add and change anything afterwards, and nothing gets a time unless you set one.</p>
            <div className="wizard-choices" role="group" aria-label="Kinds of day">
              {DAY_KINDS.map((k, i) => (
                <button key={k.id} ref={i === 0 ? first : undefined} type="button" className="template-tile wizard-tile" aria-pressed={kind === k.id} onClick={() => pick(k.id)}>
                  <span>
                    {k.title}
                    <small className="lesson-count">{k.blurb}</small>
                  </span>
                </button>
              ))}
              <button type="button" className="template-tile wizard-tile" aria-pressed={kind === "blank"} onClick={() => pick("blank")}>
                <span>
                  Start blank
                  <small className="lesson-count">Drag in every routine yourself.</small>
                </span>
              </button>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <p className="muted small">Pick the days this should go on. Tiles already on a day are kept.</p>
            <div className="week-strip wizard-days" role="group" aria-label="Days">
              {DAY_KEYS.map((d) => (
                <button key={d} type="button" className="week-day" aria-pressed={days.includes(d)} onClick={() => toggle(d)}>
                  <span className="week-day-name">{DAY_LABELS[d].short}</span>
                </button>
              ))}
            </div>
            <div className="week-actions">
              <button type="button" className="btn btn-soft btn-sm" onClick={() => setDays(WEEKDAYS)}>Mon–Fri</button>
              <button type="button" className="btn btn-soft btn-sm" onClick={() => setDays(DAY_KEYS)}>Every day</button>
              <button type="button" className="btn btn-soft btn-sm" onClick={() => setDays(WEEKEND)}>Weekend</button>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <p className="muted small">
              {rows.length
                ? "These rows go into your week. A time is optional: leave it as --:-- and the order is enough."
                : "Nothing to check yet. Drag routines into the week next."}
            </p>
            {rows.length > 0 && (
              <ol className="timetable timetable-preview wizard-list">
                {rows.map((s) => (
                  <li key={s.id} className="tt-row">
                    <span className="tt-main">
                      <strong className="tt-label">{s.title}</strong>
                      <small className="muted">{SLOT_QUICK[s.id] ? findQuick(SLOT_QUICK[s.id])?.title : "Add a lesson or routine"}</small>
                    </span>
                    <input
                      type="time"
                      className="wg-time"
                      aria-label={`${s.title} start time (optional)`}
                      value={times[s.id] ?? ""}
                      onChange={(e) => setTimes((t) => ({ ...t, [s.id]: e.target.value }))}
                    />
                  </li>
                ))}
              </ol>
            )}
          </>
        )}

        <div className="dialog-actions">
          {step < 3 ? (
            <button type="button" className="btn btn-primary" onClick={() => setStep((s) => (s + 1) as 2 | 3)} disabled={step === 2 && days.length === 0}>
              Next
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={() => onFinish({ kind, days, times })}>
              Finish — build my week
            </button>
          )}
          {step > 1 && (
            <button type="button" className="btn btn-soft" onClick={() => setStep((s) => (s - 1) as 1 | 2)}>Back</button>
          )}
          <button type="button" className="btn btn-ghost" onClick={onClose}>Skip for now</button>
        </div>
      </div>
    </div>
  );
}
