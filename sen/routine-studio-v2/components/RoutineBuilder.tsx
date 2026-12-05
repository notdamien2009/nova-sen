"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { MyRoutine, RoutineLibrary, StepCard } from "../lib/types";
import { POPULAR_IDS, SCHOOL_POPULAR_IDS, STEP_LIBRARY, libraryCards } from "../lib/data";
import { makeMine } from "../lib/mine";
import ActivityPicture from "./ActivityPicture";
import MinutesSelect from "./MinutesSelect";

const ICON_CHOICES = ["star", "sun", "home", "heart", "wake", "breakfast", "bag", "homework", "play", "sleep", "extra-maths", "extra-english"];

/** "+ Create your own": name it, pick a picture, add steps from the library, set timers, reorder, save for this learner or the whole family. */
export default function RoutineBuilder({
  library,
  initial,
  onSave,
  onClose,
}: {
  library: RoutineLibrary;
  initial?: MyRoutine;
  onSave: (m: MyRoutine) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [icon, setIcon] = useState(initial?.icon ?? "star");
  const [lib, setLib] = useState<RoutineLibrary>(initial?.library ?? library);
  const [steps, setSteps] = useState<StepCard[]>(initial?.steps ?? []);
  const [shared, setShared] = useState(!!initial?.shared);
  const [query, setQuery] = useState("");
  const first = useRef<HTMLInputElement>(null);
  useEffect(() => {
    first.current?.focus();
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);

  const q = query.trim().toLowerCase();
  const choices = useMemo(() => {
    if (q) return STEP_LIBRARY.filter((c) => c.label.toLowerCase().includes(q)).slice(0, 48);
    const ids = lib === "school" ? SCHOOL_POPULAR_IDS : POPULAR_IDS;
    const pop = ids.map((id) => libraryCards(lib).find((c) => c.id === id) ?? STEP_LIBRARY.find((c) => c.id === id)).filter((c): c is StepCard => !!c);
    return pop.length ? pop : libraryCards(lib).slice(0, 24);
  }, [q, lib]);
  const add = (c: StepCard) => setSteps((s) => [...s, { ...c, id: `${c.id.replace(/~\d+$/, "")}~${s.length + 1}` }]);
  const move = (i: number, d: -1 | 1) =>
    setSteps((s) => {
      const j = i + d;
      if (j < 0 || j >= s.length) return s;
      const n = [...s];
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });
  const can = title.trim().length > 0 && steps.length > 0;

  return (
    <div className="dialog-backdrop" onClick={onClose}>
      <div className="dialog rb" role="dialog" aria-modal="true" aria-labelledby="rb-title" onClick={(e) => e.stopPropagation()}>
        <p className="eyebrow">{initial ? "Edit your routine" : "Create your own"}</p>
        <h2 id="rb-title">{initial ? initial.title : "Make a routine"}</h2>
        <label className="rb-field">
          <span>Name</span>
          <input ref={first} className="search" value={title} maxLength={40} placeholder="e.g. Swimming bag" onChange={(e) => setTitle(e.target.value)} />
        </label>
        <div className="rb-field">
          <span>Picture</span>
          <div className="rb-icons" role="group" aria-label="Picture for this routine">
            {ICON_CHOICES.map((n) => (
              <button key={n} type="button" className="rb-icon" aria-pressed={icon === n} aria-label={n.replace("extra-", "")} onClick={() => setIcon(n)}>
                <ActivityPicture card={{ id: n, label: n, icon: n, minutes: 0 }} size={32} />
              </button>
            ))}
          </div>
        </div>
        <div className="routine-library-switch" role="group" aria-label="Show it under">
          {(["home", "school"] as const).map((o) => (
            <button key={o} type="button" className="btn btn-soft btn-sm" aria-pressed={lib === o} onClick={() => setLib(o)}>
              {o === "home" ? "Home" : "School"}
            </button>
          ))}
        </div>
        <h3 className="lib-heading">Steps in order</h3>
        {steps.length === 0 ? (
          <p className="muted small">Add steps from the pictures below.</p>
        ) : (
          <ol className="rb-steps">
            {steps.map((s, i) => (
              <li key={s.id} className="rb-step">
                <ActivityPicture card={s} size={32} />
                <span className="rb-step-label">{s.label}</span>
                <MinutesSelect value={s.minutes} label={s.label} onChange={(m) => setSteps((all) => all.map((x, j) => (j === i ? { ...x, minutes: m } : x)))} />
                <button type="button" className="icon-btn" disabled={i === 0} aria-label={`Move ${s.label} up`} onClick={() => move(i, -1)}>↑</button>
                <button type="button" className="icon-btn" disabled={i === steps.length - 1} aria-label={`Move ${s.label} down`} onClick={() => move(i, 1)}>↓</button>
                <button type="button" className="icon-btn remove" aria-label={`Remove ${s.label}`} onClick={() => setSteps((all) => all.filter((_, j) => j !== i))}>×</button>
              </li>
            ))}
          </ol>
        )}
        <h3 className="lib-heading">{q ? "Search results" : "Popular steps"}</h3>
        <input className="search" type="search" placeholder="Search all pictures" aria-label="Search pictures" value={query} onChange={(e) => setQuery(e.target.value)} />
        <div className="rb-pick">
          {choices.map((c) => (
            <button key={c.id} type="button" className="lib-card" aria-label={`Add ${c.label}`} onClick={() => add(c)}>
              <ActivityPicture card={c} size={40} />
              <span className="lib-label">{c.label}</span>
              <span className="lib-action" aria-hidden="true">+</span>
            </button>
          ))}
          {choices.length === 0 && <p className="muted small">No pictures match.</p>}
        </div>
        <label className="rb-share">
          <input type="checkbox" checked={shared} onChange={(e) => setShared(e.target.checked)} /> Share with every learner in this family
        </label>
        <div className="dialog-actions">
          <button type="button" className="btn btn-primary" disabled={!can} onClick={() => onSave(makeMine({ id: initial?.id, title, library: lib, icon, steps, shared }))}>
            Save routine
          </button>
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}
