"use client";
import { useCallback, useEffect, useState, type MouseEvent } from "react";
import Link from "next/link";
import { accountStorageKey } from "../lib/nova-account-storage";
import type {
  Routine,
  StepCard,
  TemplateId,
  RoutineLibrary,
  Theme,
  ViewMode,
  Workspace,
} from "../lib/types";
import { TEMPLATES, createRoutineFromTemplate, templateLibrary } from "../lib/data";
import { loadState, saveState } from "../lib/storage";
import { recordNovaRoutineStep } from "../lib/nova-day-bridge";
import { decodeRoutine } from "../lib/share";
import { newId } from "../lib/ids";
import {
  addStep,
  canUseChildMode,
  canUseFirstThen,
  getFirstThenPair,
  isRoutineComplete,
  moveStep,
  nextChildIndex,
  removeStep,
  setMinutes,
} from "../lib/routine";
import {
  defaultWorkspace,
  isUntouched,
  switchTemplate,
} from "../lib/workspace";
import StudioTopBar from "./StudioTopBar";
import TemplatePicker from "./TemplatePicker";
import StepList from "./StepList";
import Library from "./Library";
import ChildPlayer from "./ChildPlayer";
import FirstThenBoard from "./FirstThenBoard";
import DisplayPrefs from "./DisplayPrefs";
import { FAMILY_ACCESS_KEY, loadProfileAccess, type ProfileAccess } from "../lib/profile-access";
import FamilyPanel from "./FamilyPanel";
import MoreTools from "./MoreTools";
import Waitlist from "./Waitlist";
import ConfirmDialog from "./ConfirmDialog";
import Toast from "./Toast";
import PrintableSchedule from "./PrintableSchedule";

export const THEME_COLOURS: Record<Theme, string> = {
  default: "#F6F7FC",
  dark: "#111726",
  "high-contrast": "#FFFFFF",
  "low-sensory": "#F6F1E8",
};

type BuiltIn = Exclude<TemplateId, "custom">;

export default function StudioApp() {
  const [routine, setRoutine] = useState<Routine>(() =>
    createRoutineFromTemplate("morning"),
  );
  const [workspace, setWorkspace] = useState<Workspace>(() =>
    defaultWorkspace(routine),
  );
  const [library, setLibrary] = useState<RoutineLibrary>("home");
  const [mode, setMode] = useState<ViewMode>("parent");
  const [childIndex, setChildIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [ftStage, setFtStage] = useState<0 | 1 | 2>(0);
  const [theme, setTheme] = useState<Theme>("default");
  const [profileAccess, setProfileAccess] = useState<ProfileAccess | null>(null);
  const visibleTheme = profileAccess?.theme ?? theme;
  const [history, setHistory] = useState<Routine[]>([]);
  const [saved, setSaved] = useState(false);
  const [storageFailed, setStorageFailed] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [shared, setShared] = useState(false);
  const [classroomPreview, setClassroomPreview] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    undo?: boolean;
  } | null>(null);
  const [confirmFor, setConfirmFor] = useState<BuiltIn | null>(null);
  const [lastAdded, setLastAdded] = useState<string | undefined>();

  const snapshot = useCallback(
    (): Workspace => ({
      ...workspace,
      routines: workspace.routines.map((r) =>
        r.id === workspace.active ? { ...r, routine } : r,
      ),
    }),
    [workspace, routine],
  );
  const reset = () => {
    setChildIndex(0);
    setPaused(false);
    setFtStage(0);
  };
  const showToast = (message: string, undo = false) => {
    setToast({ message, undo });
  };
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(id);
  }, [toast]);

  // Load saved work, or a shared link.
  useEffect(() => {
    const s = loadState();
    if (s) {
      setWorkspace(s.collection ?? defaultWorkspace(s.routine));
      setRoutine(s.routine);
      setLibrary(templateLibrary(s.routine.templateId) ?? "home");
      setTheme(s.theme ?? "default");
      const lm = s.lastMode;
      setMode(
        (lm === "child" && !canUseChildMode(s.routine.steps)) ||
          (lm === "first-then" && !canUseFirstThen(s.routine.steps))
          ? "parent"
          : lm,
      );
    }
    const incoming = decodeRoutine(location.hash);
    if (incoming) {
      const classroom = new URLSearchParams(location.search).get("classroom") === "1"
        && canUseChildMode(incoming.steps);
      setShared(true);
      setClassroomPreview(classroom);
      setRoutine(incoming);
      setMode(classroom ? "child" : "parent");
    }
    setHydrated(true);
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator)
      navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);

  // Autosave (never while previewing a shared link).
  useEffect(() => {
    if (!hydrated || shared) return;
    const id = setTimeout(() => {
      const ok = saveState({
        version: 1,
        routine,
        lastMode: mode,
        theme,
        collection: snapshot(),
      });
      setSaved(ok);
      setStorageFailed(!ok);
    }, 250);
    return () => clearTimeout(id);
  }, [routine, mode, theme, hydrated, workspace, shared, snapshot]);

  useEffect(() => {
    const kid = mode !== "parent";
    document.body.classList.toggle("child-mode", kid);
    return () => document.body.classList.remove("child-mode");
  }, [mode]);

  useEffect(() => {
    const refresh = () => setProfileAccess(loadProfileAccess());
    const sync = (event: StorageEvent) => {
      if (event.key === accountStorageKey(FAMILY_ACCESS_KEY) || event.key === null) refresh();
    };
    refresh();
    window.addEventListener("storage", sync);
    window.addEventListener("pageshow", refresh);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("pageshow", refresh);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.studioMotion = profileAccess === null || profileAccess.motion ? "on" : "off";
    root.dataset.studioSpacing = profileAccess?.spacing ? "on" : "off";
    root.style.setProperty("--nova-studio-text", ((profileAccess?.font ?? 100) / 100).toString());
    root.dataset.theme = visibleTheme;
    document.body.dataset.theme = visibleTheme;
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "theme-color");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", THEME_COLOURS[visibleTheme]);
  }, [visibleTheme, profileAccess]);

  const edit = (fn: (r: Routine) => Routine, added?: string) => {
    setNotice(null);
    const next = fn(routine);
    if (next === routine) return;
    setHistory((h) => [...h.slice(-29), routine]);
    setSaved(false);
    setRoutine(next);
    setLastAdded(added);
    reset();
  };

  const changeMode = (m: ViewMode) => {
    if (m === "child" && !canUseChildMode(routine.steps)) {
      setNotice("Add at least one step before using Child mode.");
      return;
    }
    if (m === "first-then" && !canUseFirstThen(routine.steps)) {
      setNotice("First / Then needs two steps. Add another step first.");
      return;
    }
    setNotice(null);
    if (m !== mode) {
      reset();
      setMode(m);
      window.scrollTo({ top: 0 });
    }
  };

  const doSwitch = (id: BuiltIn) => {
    const prev = routine;
    const res = switchTemplate(snapshot(), routine, id);
    setHistory((h) => [...h.slice(-29), prev]);
    setWorkspace(res.workspace);
    setRoutine(res.routine);
    setSaved(false);
    reset();
    setConfirmFor(null);
    const t = TEMPLATES.find((x) => x.id === id)!;
    showToast(`Switched to ${t.shortTitle}`, true);
  };

  const activeProfile = () =>
    workspace.routines.find((r) => r.id === workspace.active)?.profile ?? "Family";

  const pickTemplate = (id: BuiltIn) => {
    if (id === routine.templateId && isUntouched(routine)) return;
    if (!isUntouched(routine)) {
      setConfirmFor(id);
    } else if (templateLibrary(routine.templateId) !== templateLibrary(id) &&
        routine.steps.length > 0) {
      newRoutine(createRoutineFromTemplate(id), activeProfile());
    } else {
      doSwitch(id);
    }
  };

  const newRoutine = (r: Routine, profile: string) => {
    const id = newId();
    const w = shared ? workspace : snapshot();
    setWorkspace({
      ...w,
      active: id,
      routines: [...w.routines, { id, profile, routine: r }],
    });
    setRoutine(r);
    setLibrary((current) => templateLibrary(r.templateId) ?? current);
    setHistory([]);
    reset();
    setConfirmFor(null);
    showToast(`Saved “${r.title}” as a new routine`);
  };

  const openRoutine = (id: string) => {
    const w = snapshot();
    const found = w.routines.find((r) => r.id === id);
    if (!found) return;
    setWorkspace({ ...w, active: id });
    setRoutine(found.routine);
    setLibrary((current) => templateLibrary(found.routine.templateId) ?? current);
    setHistory([]);
    reset();
  };

  const deleteRoutine = (id: string) => {
    const w = snapshot();
    const routines = w.routines.filter((r) => r.id !== id);
    if (!routines.length) return;
    const active = id === w.active ? routines[0].id : w.active;
    setWorkspace({ ...w, routines, active });
    if (id === w.active) {
      setRoutine(routines[0].routine);
      setHistory([]);
    }
    showToast("Routine deleted");
  };

  const undo = () => {
    const previous = history[history.length - 1];
    if (!previous) return;
    setRoutine(previous);
    setHistory((h) => h.slice(0, -1));
    setSaved(false);
    reset();
    setToast(null);
  };

  const onPrint = (e: MouseEvent<HTMLAnchorElement>) => {
    if (
      shared ||
      !saveState({
        version: 1,
        routine,
        lastMode: mode,
        theme,
        collection: snapshot(),
      })
    ) {
      e.preventDefault();
      setStorageFailed(!shared);
      window.print();
    }
  };

  const a = routine.steps.find((s) => s.id === workspace.pair?.[0]);
  const b = routine.steps.find((s) => s.id === workspace.pair?.[1]);
  const pair =
    a && b && a.id !== b.id
      ? { first: a, then: b }
      : getFirstThenPair(routine.steps);
  const total = routine.steps.reduce((n, c) => n + c.minutes, 0);
  const confirmTemplate = confirmFor
    ? TEMPLATES.find((t) => t.id === confirmFor)
    : null;

  return (
    <main
      className={`studio ${workspace.large ? "large-child" : ""} ${workspace.pictureOnly ? "picture-child" : workspace.wordsOnly ? "words-child" : ""} ${hydrated ? "is-ready" : ""}`}
    >
      <div className="no-print">
        {mode === "parent" && (
          <>
            <StudioTopBar mode={mode} onMode={changeMode} onPrint={onPrint} />

            {shared && (
              <div className="banner">
                <span>
                  You are looking at a shared routine. It is not saved on this
                  device yet.
                </span>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    newRoutine(routine, "Family");
                    setShared(false);
                    window.history.replaceState(null, "", location.pathname);
                  }}
                >
                  Save a copy
                </button>
              </div>
            )}

            <section className="studio-hero">
              <div className="studio-hero-text">
                <span className="eyebrow">Today’s routine</span>
                <h1>{routine.title}</h1>
                <p className="muted">
                  {routine.steps.length}{" "}
                  {routine.steps.length === 1 ? "step" : "steps"}
                  {total > 0 && ` · about ${total} minutes`}
                </p>
              </div>
              <div className="studio-hero-actions">
                <button
                  className="btn btn-primary btn-lg start-btn"
                  onClick={() => changeMode("child")}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="ui-ic">
                    <path d="M8 5.5v13l10-6.5z" />
                  </svg>
                  Start routine
                </button>
                <button
                  className="btn btn-soft btn-lg"
                  onClick={() => changeMode("first-then")}
                >
                  First / Then
                </button>
              </div>
              {notice && (
                <p className="notice" role="status">
                  {notice}
                </p>
              )}
              <div className="picker-label">Choose a routine</div>
              <div className="routine-library-switch" role="group" aria-label="Routine library setting">
                {(["home", "school"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    className="btn btn-soft"
                    aria-pressed={library === option}
                    onClick={() => setLibrary(option)}
                  >
                    {option === "home" ? "Home" : "School"}
                  </button>
                ))}
              </div>
              <p className="routine-library-note">
                {library === "school"
                  ? "Picture routines for school or learning at home. Switch libraries without changing your current routine."
                  : "Picture routines for everyday life at home. Switch to School for lessons and classroom transitions."}
              </p>
              <TemplatePicker
                library={library}
                value={routine.templateId}
                onPick={pickTemplate}
              />
            </section>

            <div className="studio-grid">
              <section className="panel schedule" aria-labelledby="sched-title">
                <div className="panel-head">
                  <div>
                    <span className="eyebrow">Your steps</span>
                    <h2 id="sched-title">In this order</h2>
                  </div>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={undo}
                    disabled={!history.length}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      className="ui-ic"
                    >
                      <path d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3" />
                    </svg>
                    Undo
                  </button>
                </div>
                <StepList
                  steps={routine.steps}
                  lastAdded={lastAdded}
                  onRemove={(i) => edit((r) => removeStep(r, i))}
                  onMove={(i, d) => edit((r) => moveStep(r, i, d))}
                  onMinutes={(i, m) => edit((r) => setMinutes(r, i, m))}
                />
                <div className="save-note" role="status">
                  <span
                    className={`save-dot ${storageFailed ? "is-bad" : saved ? "is-ok" : ""}`}
                    aria-hidden="true"
                  />
                  {shared
                    ? "Shared routine — not saved yet"
                    : storageFailed
                      ? "Could not save on this device. You can still use and print it now."
                      : saved
                        ? "Saved on this device"
                        : "Saving…"}
                </div>
              </section>
              <Library
                library={library}
                addedIds={routine.steps.map((c) => c.id)}
                custom={workspace.custom}
                onAdd={(c: StepCard) => edit((r) => addStep(r, c), c.id)}
              />
            </div>

            <div className="studio-lower">
              <FamilyPanel
                workspace={snapshot()}
                routine={routine}
                onWorkspace={setWorkspace}
                onOpen={openRoutine}
                onRename={(title) => edit((r) => ({ ...r, title }))}
                onNew={newRoutine}
                onDelete={deleteRoutine}
              />
              <MoreTools
                sharedReadAloud={profileAccess?.audio}
                workspace={workspace}
                routine={routine}
                onWorkspace={setWorkspace}
                onEditRoutine={(r) => edit(() => r)}
                onAdd={(c) => edit((r) => addStep(r, c), c.id)}
              />
              <DisplayPrefs
                shared={!!profileAccess}
                theme={visibleTheme}
                onTheme={(t) => {
                  setSaved(false);
                  setTheme(t);
                }}
              />
              <section className="panel">
                <Waitlist compact />
              </section>
            </div>

            <footer className="studio-foot">
              <p>
                Golden Steps Routines is a visual planning tool. It is not therapy, a
                diagnosis or a behaviour programme.
              </p>
              <nav aria-label="Studio footer">
                <Link href="/">Home</Link>
                <Link href="/pricing">Pricing</Link>
                <Link href="/privacy">Privacy</Link>
              </nav>
            </footer>
          </>
        )}

        {mode === "child" && (
          <ChildPlayer
            routine={routine}
            index={childIndex}
            paused={paused}
            readAloud={profileAccess?.audio ?? !!workspace.readAloud}
            onDone={() => {
              if (isRoutineComplete(childIndex, routine.steps.length)) return;
              if (!shared) recordNovaRoutineStep(routine, childIndex, workspace.active);
              setChildIndex(nextChildIndex(childIndex, routine.steps.length));
            }}
            onStartAgain={reset}
            onPause={() => setPaused(true)}
            onResume={() => setPaused(false)}
            parentLabel={classroomPreview ? "Back to Today Board" : undefined}
            onParent={() => {
              if (classroomPreview) {
                window.location.assign("/today-board#present");
              } else {
                changeMode("parent");
              }
            }}
          />
        )}

        {mode === "first-then" && pair && (
          <FirstThenBoard
            pair={pair}
            stage={ftStage}
            onDone={() => setFtStage((s) => (s === 0 ? 1 : 2))}
            onStartAgain={() => setFtStage(0)}
            onParent={() => changeMode("parent")}
          />
        )}

        {confirmTemplate && (
          <ConfirmDialog
            title={`Switch to ${confirmTemplate.shortTitle}?`}
            body={`This replaces the steps in “${routine.title}” with the ${confirmTemplate.title.toLowerCase()} steps. You can undo straight after.`}
            confirm="Switch routine"
            alt="Keep this one and add as new"
            onConfirm={() => doSwitch(confirmTemplate.id)}
            onAlt={() =>
              newRoutine(
                createRoutineFromTemplate(confirmTemplate.id),
                activeProfile(),
              )
            }
            onCancel={() => setConfirmFor(null)}
          />
        )}
        {toast && (
          <Toast
            message={toast.message}
            action={toast.undo && history.length ? "Undo" : undefined}
            onAction={undo}
          />
        )}
      </div>
      <div className="print-only">
        <PrintFallback routine={routine} />
      </div>
    </main>
  );
}

function PrintFallback({ routine }: { routine: Routine }) {
  return <PrintableSchedule routine={routine} layout="vertical" />;
}
