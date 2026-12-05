"use client";
import { useState } from "react";
import type { MyRoutine, RoutineLibrary, StepCard } from "../lib/types";
import { SUGGESTED, allRoutines, quickSteps, type Quick } from "../lib/quick";
import ActivityPicture from "./ActivityPicture";
import { useArmable } from "./armable";

const pic = (icon: string, label: string): StepCard => ({ id: icon, label, icon, minutes: 0 });

function QTile({ q, steps, extra }: { q: { id: string; title: string; icon: string }; steps: () => StepCard[]; extra?: React.ReactNode }) {
  const arm = useArmable();
  return (
    <div className="qr-item">
      <button type="button" className="qr-tile" {...arm(() => ({ kind: "steps", label: q.title, steps: steps(), group: { title: q.title } }))}>
        <ActivityPicture card={pic(q.icon, q.title)} size={44} />
        <span className="qr-title">{q.title}</span>
      </button>
      {extra}
    </div>
  );
}

/** Left palette: 10 suggested routines for Home or School, "+ Create your own", My routines, and the rest under "More routines". */
export default function QuickRoutines({
  library,
  onLibrary,
  mine,
  onCreate,
  onEdit,
  onDuplicate,
  onDelete,
}: {
  library: RoutineLibrary;
  onLibrary: (l: RoutineLibrary) => void;
  mine: MyRoutine[];
  onCreate: () => void;
  onEdit: (m: MyRoutine) => void;
  onDuplicate: (m: MyRoutine) => void;
  onDelete: (m: MyRoutine) => void;
}) {
  const [more, setMore] = useState(false);
  const [search, setSearch] = useState("");
  const mineHere = mine.filter((m) => m.library === library);
  const list: Quick[] = SUGGESTED[library];
  const needle = search.trim().toLowerCase();
  const hit = (t: string) => !needle || t.toLowerCase().includes(needle);
  const sections = (["home", "school"] as const).map((l) => ({
    key: l,
    title: l === "home" ? "All home routines" : "All school routines",
    items: allRoutines(l).filter((q) => hit(q.title)),
  }));
  const allMine = mine.filter((m) => hit(m.title));
  const total = allRoutines("home").length + allRoutines("school").length + mine.length;
  return (
    <section className="panel qr" aria-labelledby="qr-title">
      <div className="panel-head">
        <div>
          <span className="eyebrow">Ready-made routines</span>
          <h2 id="qr-title">Drag into the week</h2>
        </div>
      </div>
      <div className="routine-library-switch" role="group" aria-label="Routine library">
        {(["home", "school"] as const).map((o) => (
          <button key={o} type="button" className="btn btn-soft" aria-pressed={library === o} onClick={() => onLibrary(o)}>
            {o === "home" ? "Home" : "School"}
          </button>
        ))}
      </div>
      <p className="muted small">Drag a tile onto a slot, or tap it and then tap a slot. The week is never cleared.</p>
      <div className="qr-grid" role="list" aria-label={`${library === "home" ? "Home" : "School"} routines`}>
        {list.map((q) => (
          <QTile key={q.id} q={q} steps={() => quickSteps(q)} />
        ))}
        <button type="button" className="qr-tile qr-create" onClick={onCreate}>
          <span className="qr-plus" aria-hidden="true">+</span>
          <span className="qr-title">Create your own</span>
        </button>
      </div>
      {mineHere.length > 0 && (
        <>
          <h3 className="lib-heading">My routines</h3>
          <div className="qr-grid">
            {mineHere.map((m) => (
              <QTile
                key={m.id}
                q={m}
                steps={() => m.steps.map((s) => ({ ...s }))}
                extra={
                  <span className="qr-tools" role="group" aria-label={`${m.title} tools`}>
                    <button type="button" className="icon-btn" aria-label={`Edit ${m.title}`} title="Edit" onClick={() => onEdit(m)}>✎</button>
                    <button type="button" className="icon-btn" aria-label={`Duplicate ${m.title}`} title="Duplicate" onClick={() => onDuplicate(m)}>⧉</button>
                    <button type="button" className="icon-btn remove" aria-label={`Delete ${m.title}`} title="Delete" onClick={() => onDelete(m)}>×</button>
                  </span>
                }
              />
            ))}
          </div>
        </>
      )}
      <button type="button" className="btn btn-soft btn-sm qr-more-btn" aria-expanded={more} onClick={() => setMore((v) => !v)}>
        {more ? "Hide all routines" : `Show all routines (${total})`}
      </button>
      {more && (
        <div className="qr-all">
          <div className="search-wrap">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="ui-ic">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-4-4" />
            </svg>
            <input className="search" type="search" placeholder="Search all routines" aria-label="Search all routines" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          {sections.map((s) => (
            <div key={s.key}>
              <h3 className="lib-heading">{s.title} <span className="count-pill">{s.items.length}</span></h3>
              {s.items.length === 0 ? (
                <p className="muted small">No routines match.</p>
              ) : (
                <div className="qr-grid">
                  {s.items.map((q) => (
                    <QTile key={q.id} q={q} steps={() => quickSteps(q)} />
                  ))}
                </div>
              )}
            </div>
          ))}
          {allMine.length > 0 && (
            <div>
              <h3 className="lib-heading">My routines <span className="count-pill">{allMine.length}</span></h3>
              <div className="qr-grid">
                {allMine.map((m) => (
                  <QTile key={m.id} q={m} steps={() => m.steps.map((s) => ({ ...s }))} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
