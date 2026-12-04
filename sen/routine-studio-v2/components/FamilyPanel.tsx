"use client";
import { useState } from "react";
import type { Routine, TemplateId, Workspace } from "../lib/types";
import {
  TEMPLATES,
  createBlankRoutine,
  createRoutineFromTemplate,
} from "../lib/data";

interface Props {
  workspace: Workspace;
  routine: Routine;
  onWorkspace: (w: Workspace) => void;
  onOpen: (id: string) => void;
  onRename: (title: string) => void;
  onNew: (r: Routine, profile: string) => void;
  onDelete: (id: string) => void;
}

export default function FamilyPanel({
  workspace: w,
  routine,
  onWorkspace,
  onOpen,
  onRename,
  onNew,
  onDelete,
}: Props) {
  const active = w.routines.find((r) => r.id === w.active);
  const [profile, setProfile] = useState(active?.profile || "Family");
  const [name, setName] = useState("");
  const titleOf = (id: string, r: Routine) =>
    id === w.active ? routine.title : r.title;
  return (
    <details className="panel fold" id="my-routines">
      <summary>
        <span>
          <span className="eyebrow">Saved on this device</span>
          <strong className="fold-title">My routines & family</strong>
        </span>
        <span className="count-pill">{w.routines.length} saved</span>
      </summary>
      <div className="fold-body">
        <div className="saved-list">
          {w.routines.map((s) => (
            <div
              key={s.id}
              className={`saved-item ${s.id === w.active ? "is-active" : ""}`}
            >
              <button
                className="saved-open"
                onClick={() => onOpen(s.id)}
                aria-current={s.id === w.active ? "true" : undefined}
              >
                <strong>{titleOf(s.id, s.routine)}</strong>
                <small>
                  {s.profile} ·{" "}
                  {(s.id === w.active ? routine : s.routine).steps.length} steps
                </small>
              </button>
              {w.routines.length > 1 && (
                <button
                  className="icon-btn remove"
                  aria-label={`Delete ${titleOf(s.id, s.routine)}`}
                  onClick={() => {
                    if (
                      confirm(
                        `Delete “${titleOf(s.id, s.routine)}”? This cannot be undone.`,
                      )
                    )
                      onDelete(s.id);
                  }}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="ui-ic">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              )}
            </div>
          ))}
        </div>
        <div className="tool-grid">
          <label className="field">
            <span>Routine name</span>
            <input
              key={w.active + routine.title}
              defaultValue={routine.title}
              maxLength={80}
              onBlur={(e) => {
                const t = e.target.value.trim();
                if (t && t !== routine.title) onRename(t);
                else e.target.value = routine.title;
              }}
            />
          </label>
          <label className="field">
            <span>Who is it for?</span>
            <select
              value={profile}
              onChange={(e) => setProfile(e.target.value)}
            >
              {w.profiles.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="btn-row">
          <button
            className="btn btn-soft"
            onClick={() =>
              onNew({ ...routine, title: `${routine.title} (copy)` }, profile)
            }
          >
            Duplicate for {profile}
          </button>
          <button
            className="btn btn-soft"
            onClick={() => onNew(createBlankRoutine(), profile)}
          >
            New blank routine
          </button>
          <label className="field inline">
            <span className="sr-only">New routine from a template</span>
            <select
              value=""
              onChange={(e) => {
                if (e.target.value)
                  onNew(
                    createRoutineFromTemplate(
                      e.target.value as Exclude<TemplateId, "custom">,
                    ),
                    profile,
                  );
              }}
            >
              <option value="">+ New from template…</option>
              {(["home", "school"] as const).map((library) => (
                <optgroup key={library} label={library === "home" ? "Home" : "School"}>
                  {TEMPLATES.filter((t) => t.library === library).map((t) => (
                    <option key={t.id} value={t.id}>{t.title}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
        </div>
        <form
          className="add-profile"
          onSubmit={(e) => {
            e.preventDefault();
            const p = name.trim();
            if (p && !w.profiles.includes(p)) {
              onWorkspace({ ...w, profiles: [...w.profiles, p] });
              setProfile(p);
              setName("");
            }
          }}
        >
          <label className="field">
            <span>Add a child or family member (a nickname is fine)</span>
            <input
              value={name}
              maxLength={30}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Sam"
            />
          </label>
          <button className="btn btn-soft" disabled={!name.trim()}>
            Add
          </button>
        </form>
        <p className="muted small">
          Profiles are just labels on this device. There is no account and
          nothing is uploaded.
        </p>
      </div>
    </details>
  );
}
