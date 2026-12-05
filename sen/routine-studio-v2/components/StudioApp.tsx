"use client";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import type {
  DayKey,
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
  reorderStep,
  setMinutes,
} from "../lib/routine";
import {
  DAY_KEYS,
  DAY_LABELS,
  WEEKDAYS,
  blankDay,
  clearDay,
  cloneRoutine,
  dayKeyOf,
  daysWithSteps,
  fillDays,
  applyPending,
  hasSenPlan,
  reflow,
  weekFromRoutine,
  weekFromSenPlan,
  yesterdayOf,
} from "../lib/week";
import { loadCatalogue, readSenPlan } from "../lib/catalogue";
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
import WeekPlanner from "./WeekPlanner";
import SetupWizard from "./SetupWizard";
import LessonPicker from "./LessonPicker";
import Timetable from "./Timetable";
import { DndProvider, type Payload, type Target } from "./dnd";
import ArmedBar from "./ArmedBar";
import QuickRoutines from "./QuickRoutines";
import RoutineBuilder from "./RoutineBuilder";
import TileDialog from "./TileDialog";
import WeekGrid from "./WeekGrid";
import type { SetupResult } from "./SetupWizard";
import { addSlot, addTiles, applyDayKind, cellOf, clearColumn, copyColumn, copyRow, moveSlot, moveTile, moveTileBy, removeSlot, removeStepById, removeTile, renameSlot, reorderSlot, setSlotTime, setStepMinutes, setStepTime, slotsOf, syncDay, syncWeek, type CellRef } from "../lib/grid";
import { fillForSlot } from "../lib/quick";
import { duplicateMine, loadFamilyRoutines, mineList, removeMine, saveFamilyRoutines, upsertMine } from "../lib/mine";
import type { MyRoutine } from "../lib/types";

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
  const [today, setToday] = useState<DayKey>("mon");
  const [wizard, setWizard] = useState(false);
  const [pendingCopy, setPendingCopy] = useState<{ targets: DayKey[]; label: string } | null>(null);
  const [weekHistory, setWeekHistory] = useState<Workspace[]>([]);
  const [say, setSay] = useState("");
  const [tileAt, setTileAt] = useState<CellRef | null>(null);
  const [builder, setBuilder] = useState<{ initial?: MyRoutine } | null>(null);
  const [family, setFamily] = useState<MyRoutine[]>([]);
  const [dropAsk, setDropAsk] = useState<{ ref: CellRef; day: DayKey } | null>(null);
  const [slotAsk, setSlotAsk] = useState<string | null>(null);
  const [delAsk, setDelAsk] = useState<MyRoutine | null>(null);
  const reconciled = useRef(false);
  const gridMode = !shared && !!workspace.week && !!workspace.weekDay;

  const snapshot = useCallback(
    (): Workspace =>
      workspace.weekDay
        ? // Week mode: the routine on screen is that day. Saved routines stay as they were.
          { ...workspace, week: { ...workspace.week, [workspace.weekDay]: routine } }
        : {
            ...workspace,
            routines: workspace.routines.map((r) =>
              r.id === workspace.active ? { ...r, routine } : r,
            ),
          },
    [workspace, routine],
  );
  const routineNow = routine;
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
    try {
      // Copy the old Parent Hub planner into this learner's week once (see NovaAccount.routines.migratePlanner). Nothing is deleted.
      (window as unknown as { NovaAccount?: { routines?: { migratePlanner?: () => unknown } } }).NovaAccount?.routines?.migratePlanner?.();
    } catch {
      /* no account yet */
    }
    const s = loadState();
    const td = dayKeyOf();
    let senPlan: ReturnType<typeof readSenPlan> = null;
    setToday(td);
    if (s) {
      let ws = s.collection ?? defaultWorkspace(s.routine);
      let r = s.routine;
      if (ws.week) {
        // Child mode and First/Then always show today.
        if (s.lastMode !== "parent") {
          const wk = ws.week[td] ?? blankDay(td);
          ws = { ...ws, week: { ...ws.week, [td]: wk }, weekDay: td, weekSetup: true };
          r = wk;
        } else if (ws.weekDay && ws.week[ws.weekDay]) {
          r = ws.week[ws.weekDay]!;
        }
      } else if (ws.weekSetup !== false) {
        const plan = readSenPlan();
        if (hasSenPlan(plan)) {
          // One-off upgrade from SEN Connect: its week plan becomes the Studio week (see applySenPlan below).
          ws = { ...ws, weekSetup: true };
          senPlan = plan;
        } else {
          // One-off upgrade: the single routine already saved fills every day. Nothing is lost.
          const week = weekFromRoutine(s.routine);
          ws = { ...ws, week, weekDay: td, weekSetup: true };
          r = week[td]!;
        }
      } else {
        setWizard(true);
      }
      if (ws.pendingAdds?.length && !senPlan) {
        const week = applyPending(ws.week, ws.pendingAdds);
        ws = { ...ws, week, weekSetup: true, pendingAdds: undefined };
        if (ws.weekDay && week[ws.weekDay]) r = week[ws.weekDay]!;
      }
      setWorkspace(ws);
      setRoutine(r);
      setLibrary(templateLibrary(r.templateId) ?? "home");
      setTheme(s.theme ?? "default");
      const lm = s.lastMode;
      setMode(
        (lm === "child" && !canUseChildMode(r.steps)) ||
          (lm === "first-then" && !canUseFirstThen(r.steps))
          ? "parent"
          : lm,
      );
    } else {
      // First visit for this learner: offer the three-step week setup.
      setWorkspace((w) => ({ ...w, weekSetup: false }));
      setWizard(true);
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
    if (senPlan) {
      // Autosave waits until the old SEN Connect plan has been copied across, so nothing is overwritten.
      const plan = senPlan;
      const pendingAdds = s?.collection?.pendingAdds;
      const timeout = new Promise<null>((res) => setTimeout(() => res(null), 4000));
      Promise.race([loadCatalogue().catch(() => null), timeout]).then((cat) => {
        const week = applyPending(weekFromSenPlan(plan, cat?.lessons ?? []), pendingAdds);
        const todays = week[td] ?? blankDay(td);
        setWorkspace((w) => ({ ...w, week: { ...week, [td]: todays }, weekDay: td, weekSetup: true, pendingAdds: undefined }));
        setRoutine(todays);
        setLibrary((c) => templateLibrary(todays.templateId) ?? c);
        if (!todays.steps.length) setMode("parent");
        setHydrated(true);
      });
    } else setHydrated(true);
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

  // Bring an older week into grid shape once (flat days become the "Existing plan" row). Nothing is lost.
  useEffect(() => {
    if (!hydrated || shared || !workspace.week || !workspace.weekDay || reconciled.current) return;
    reconciled.current = true;
    const n = syncWeek(snapshot());
    setWorkspace(n);
    setRoutine(n.week?.[workspace.weekDay] ?? routine);
  }, [hydrated, shared, workspace.week, workspace.weekDay, snapshot, routine]);
  // First open: the week only exists after the first save, so run the planner copy once more, then pick up its result.
  const plannerTried = useRef(false);
  useEffect(() => {
    if (!hydrated || shared || !workspace.week || !workspace.weekDay || workspace.plannerMigrated || plannerTried.current) return;
    const id = setTimeout(() => {
      plannerTried.current = true;
      try {
        (window as unknown as { NovaAccount?: { routines?: { migratePlanner?: () => { migrated?: number } } } }).NovaAccount?.routines?.migratePlanner?.();
        const s = loadState();
        if (s?.collection?.plannerMigrated) {
          const ws = syncWeek(s.collection);
          const d = ws.weekDay ?? workspace.weekDay!;
          setWorkspace(ws);
          setRoutine(ws.week?.[d] ?? s.routine);
        }
      } catch {
        /* no account yet */
      }
    }, 600);
    return () => clearTimeout(id);
  }, [hydrated, shared, workspace.week, workspace.weekDay, workspace.plannerMigrated]);
  useEffect(() => {
    try {
      setFamily(loadFamilyRoutines());
    } catch {
      /* no account yet */
    }
  }, []);

  useEffect(() => {
    const kid = mode !== "parent";
    document.body.classList.toggle("child-mode", kid);
    return () => document.body.classList.remove("child-mode");
  }, [mode]);

  useEffect(() => {
    const refresh = () => setProfileAccess(loadProfileAccess());
    const sync = (event: StorageEvent) => {
      if (event.key === null || (typeof event.key === "string" && event.key.startsWith(FAMILY_ACCESS_KEY))) refresh();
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
    let next = fn(routine);
    if (next === routine) return;
    if (workspace.slots && workspace.weekDay) {
      next = syncDay(next, workspace.slots);
      setWeekHistory((h) => [...h.slice(-29), snapshot()]);
    } else setHistory((h) => [...h.slice(-29), routine]);
    setSaved(false);
    setRoutine(next);
    setLastAdded(added);
    reset();
  };

﻿  /* ---------- week grid (drag and drop) ---------- */
  const slotTitle = (id: string) => slotsOf(workspace).find((s) => s.id === id)?.title ?? "";
  const editWeek = (fn: (w: Workspace) => Workspace, announce?: string, undoable = true) => {
    const w = syncWeek(snapshot());
    const n = fn(w);
    if (n === w) return;
    if (undoable) setWeekHistory((h) => [...h.slice(-29), w]);
    setWorkspace(n);
    const d = n.weekDay ?? workspace.weekDay;
    if (d) setRoutine(n.week?.[d] ?? syncDay(blankDay(d), slotsOf(n)));
    setSaved(false);
    setNotice(null);
    if (announce) setSay(announce);
  };
  const undoWeek = () => {
    const prev = weekHistory[weekHistory.length - 1];
    if (!prev) return;
    const d = workspace.weekDay ?? prev.weekDay;
    setWeekHistory((h) => h.slice(0, -1));
    setWorkspace({ ...prev, weekDay: d });
    if (d) setRoutine(prev.week?.[d] ?? syncDay(blankDay(d), slotsOf(prev)));
    setSaved(false);
    reset();
    setToast(null);
    setSay("Undone");
  };
  const addSteps = (p: Extract<Payload, { kind: "steps" }>, day: DayKey, slot: string, index?: number) =>
    editWeek((w) => addTiles(w, day, slot, p.steps, { group: p.group, index }), `${p.label} added to ${DAY_LABELS[day].long}, ${slotTitle(slot)}`);
  const onDrop = (p: Payload, t: Target, copy: boolean) => {
    if (p.kind === "steps" && t.type === "cell") return addSteps(p, t.day, t.slot, t.index);
    if (p.kind === "tile" && t.type === "cell")
      return editWeek((w) => moveTile(w, p.ref, { day: t.day, slot: t.slot, index: t.index }, copy), `${p.label} ${copy ? "copied" : "moved"} to ${DAY_LABELS[t.day].long}, ${slotTitle(t.slot)}`);
    if (p.kind === "tile" && t.type === "day") {
      if (t.day === p.ref.day) return;
      if (copy) return editWeek((w) => moveTile(w, p.ref, { day: t.day, slot: p.ref.slot }, true), `${p.label} copied to ${DAY_LABELS[t.day].long}`);
      setDropAsk({ ref: p.ref, day: t.day });
      return;
    }
    if (p.kind === "slot" && t.type === "slot") return editWeek((w) => reorderSlot(w, p.id, t.before), `${p.label} moved`);
    setSay("Drop it on a slot in the week");
  };
  const onTap = (p: Payload, t: Target) => {
    if (p.kind === "steps" && t.type === "cell") addSteps(p, t.day, t.slot);
  };
  const askRemoveSlot = (id: string) => {
    const w = snapshot();
    if (DAY_KEYS.some((d) => cellOf(w, d, id).length)) setSlotAsk(id);
    else editWeek((x) => removeSlot(x, id), "Slot deleted");
  };
  const saveMine = (m: MyRoutine) => {
    const r = upsertMine(workspace, family, m);
    saveFamilyRoutines(r.family);
    setFamily(r.family);
    setWorkspace({ ...snapshot(), mine: r.mine });
    setBuilder(null);
    setSaved(false);
    showToast(`Saved “${m.title}” under My routines`);
  };
  const dropMine = (m: MyRoutine) => {
    const r = removeMine(workspace, family, m.id);
    saveFamilyRoutines(r.family);
    setFamily(r.family);
    setWorkspace({ ...snapshot(), mine: r.mine });
    setSaved(false);
    setDelAsk(null);
    showToast(`Deleted “${m.title}”`);
  };
  const finishSetup = (r: SetupResult) => {
    const w = syncWeek(snapshot());
    let n = r.kind === "blank" ? w : applyDayKind(w, r.kind, r.days, fillForSlot);
    for (const [id, tm] of Object.entries(r.times)) if (tm) n = setSlotTime(n, id, tm);
    const day = r.days.includes(today) ? today : (r.days[0] ?? today);
    const week = { ...n.week };
    for (const d of r.days) if (!week[d]) week[d] = syncDay(blankDay(d), slotsOf(n));
    n = { ...n, week, weekDay: day, weekSetup: true };
    setWorkspace(n);
    setRoutine(n.week![day] ?? syncDay(blankDay(day), slotsOf(n)));
    setHistory([]);
    setWeekHistory([]);
    setWizard(false);
    reset();
    showToast("Your week is set up. Drag routines in, or tap a slot.");
  };

  const changeMode = (m: ViewMode, keepDay = false) => {
    let routine = routineNow;
    if (m !== "parent" && !keepDay && workspace.week && workspace.weekDay !== today) {
      // Child mode and First/Then use today's routine for this learner.
      const w = snapshot();
      routine = w.week?.[today] ?? blankDay(today);
      setWorkspace({ ...w, week: { ...w.week, [today]: routine }, weekDay: today });
      setRoutine(routine);
      setHistory([]);
    }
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
    if (workspace.weekDay) {
      // Week mode: a ready-made routine fills this day, keeping its start time.
      const t = createRoutineFromTemplate(id);
      setHistory((h) => [...h.slice(-29), prev]);
      setRoutine({ ...t, startTime: prev.startTime });
      setSaved(false);
      reset();
      setConfirmFor(null);
      showToast(`${DAY_LABELS[workspace.weekDay].long} now uses ${TEMPLATES.find((x) => x.id === id)!.shortTitle}`, true);
      return;
    }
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
    if (workspace.weekDay) {
      if (routine.steps.length) setConfirmFor(id);
      else doSwitch(id);
      return;
    }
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
      weekDay: undefined,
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
    setWorkspace({ ...w, weekDay: undefined, active: id });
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
    if (id === w.active && !w.weekDay) {
      setRoutine(routines[0].routine);
      setHistory([]);
    }
    showToast("Routine deleted");
  };

  const undo = () => {
    if (gridMode) return undoWeek();
    const previous = history[history.length - 1];
    if (!previous) return;
    setRoutine(previous);
    setHistory((h) => h.slice(0, -1));
    setSaved(false);
    reset();
    setToast(null);
  };

  /* ---------- week planner ---------- */
  const selectDay = (d: DayKey) => {
    if (d === workspace.weekDay) return;
    const w = workspace.slots ? syncWeek(snapshot()) : snapshot();
    const next = w.week?.[d] ?? (w.slots ? syncDay(blankDay(d), w.slots) : blankDay(d));
    setWorkspace({ ...w, week: { ...w.week, [d]: next }, weekDay: d, weekSetup: true });
    setRoutine(next);
    setLibrary((c) => templateLibrary(next.templateId) ?? c);
    setHistory([]);
    setNotice(null);
    reset();
  };
  const copyTo = (targets: DayKey[], label: string, force = false) => {
    const from = workspace.weekDay;
    if (!from) return;
    const w = snapshot();
    const t = targets.filter((d) => d !== from);
    if (!force && daysWithSteps(w.week, t, from).length) {
      setPendingCopy({ targets: t, label });
      return;
    }
    if (w.slots) editWeek((x) => copyColumn(x, from, t));
    else setWorkspace({ ...w, week: fillDays(w.week, routine, t) });
    setPendingCopy(null);
    setSaved(false);
    showToast(`Copied ${DAY_LABELS[from].long} to ${label}`);
  };
  const sameAsYesterday = () => {
    const from = workspace.weekDay;
    if (!from) return;
    const y = yesterdayOf(from);
    const src = snapshot().week?.[y];
    if (!src || !src.steps.length) {
      setNotice(`${DAY_LABELS[y].long} has nothing planned yet, so there is nothing to copy.`);
      return;
    }
    edit(() => ({ ...cloneRoutine(src), title: routine.title }));
    showToast(`${DAY_LABELS[from].long} is now the same as ${DAY_LABELS[y].long}`, true);
  };
  const closeWizard = () => {
    setWizard(false);
    if (workspace.weekSetup === false && !workspace.week) {
      // Skipped: keep what is on screen as today, other days start empty.
      const w = snapshot();
      setWorkspace({ ...w, week: { [today]: routine }, weekDay: today, weekSetup: true });
    }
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

  const heroEl = (
            <section className="studio-hero">
              <div className="studio-hero-text">
                <span className="eyebrow">
                  {workspace.weekDay
                    ? `${DAY_LABELS[workspace.weekDay].long}${workspace.weekDay === today ? " · today" : ""}`
                    : "Today’s routine"}
                </span>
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
              {!gridMode && (
              <>
              <div className="picker-label">
                {workspace.weekDay ? "Start this day from a ready-made routine" : "Choose a routine"}
              </div>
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
              </>
              )}
            </section>
  );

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

            {!gridMode && heroEl}

            {gridMode ? (
﻿            <DndProvider onDrop={onDrop} onTap={onTap}>
              <ArmedBar slots={slotsOf(workspace)} day={workspace.weekDay!} onAdd={(p, d, s) => onTap(p, { type: "cell", day: d, slot: s })} />
              <div className="build-layout">
                <aside className="build-left" aria-label="Ready-made routines">
                  <QuickRoutines
                    library={library}
                    onLibrary={setLibrary}
                    mine={mineList(workspace, family)}
                    onCreate={() => setBuilder({})}
                    onEdit={(m) => setBuilder({ initial: m })}
                    onDuplicate={(m) => saveMine(duplicateMine(m))}
                    onDelete={(m) => setDelAsk(m)}
                  />
                </aside>
                <div className="build-centre">
                  {heroEl}
                  <WeekPlanner
                    grid
                    week={snapshot().week}
                    activeDay={workspace.weekDay}
                    today={today}
                    routine={routine}
                    note={notice}
                    onSelect={selectDay}
                    onSameAsYesterday={sameAsYesterday}
                    onCopyWeekdays={() => copyTo(WEEKDAYS, "Mon–Fri")}
                    onCopyAll={() => copyTo(DAY_KEYS, "all days")}
                    onClear={() => {
                      editWeek((w) => clearColumn(w, workspace.weekDay!), `${DAY_LABELS[workspace.weekDay!].long} cleared`);
                      showToast(`${DAY_LABELS[workspace.weekDay!].long} cleared`, true);
                    }}
                    onStartTime={() => {}}
                    onSetup={() => setWizard(true)}
                    onPreview={() => changeMode("child", true)}
                  />
                  <section className="panel wg-panel" aria-labelledby="wg-title">
                    <div className="panel-head">
                      <div>
                        <span className="eyebrow">Drag tiles here</span>
                        <h2 id="wg-title">The week, morning to night</h2>
                      </div>
                      <button className="btn btn-ghost btn-sm" onClick={undoWeek} disabled={!weekHistory.length}>
                        <svg viewBox="0 0 24 24" aria-hidden="true" className="ui-ic"><path d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3" /></svg>
                        Undo
                      </button>
                    </div>
                    <WeekGrid
                      ws={snapshot()}
                      today={today}
                      activeDay={workspace.weekDay}
                      onSelectDay={selectDay}
                      onOpenTile={setTileAt}
                      onFold={(part) => editWeek((w) => ({ ...w, folded: (w.folded ?? []).includes(part) ? (w.folded ?? []).filter((x) => x !== part) : [...(w.folded ?? []), part] }), undefined, false)}
                      onDense={() => editWeek((w) => ({ ...w, dense: !w.dense }), undefined, false)}
                      onAddSlot={(after, part) => editWeek((w) => addSlot(w, after, part).ws, "Slot added")}
                      onRenameSlot={(id, t) => editWeek((w) => renameSlot(w, id, t))}
                      onSlotTime={(id, t) => editWeek((w) => setSlotTime(w, id, t), undefined, false)}
                      onMoveSlot={(id, dir) => editWeek((w) => moveSlot(w, id, dir), "Slot moved")}
                      onRemoveSlot={askRemoveSlot}
                      onCopyRow={(id) => {
                        editWeek((w) => copyRow(w, id, workspace.weekDay!), `${slotTitle(id)} copied across the week`);
                        showToast(`${slotTitle(id)} copied from ${DAY_LABELS[workspace.weekDay!].long} to every day`, true);
                      }}
                    />
                    <div className="save-note" role="status">
                      <span className={`save-dot ${storageFailed ? "is-bad" : saved ? "is-ok" : ""}`} aria-hidden="true" />
                      {storageFailed ? "Could not save on this device. You can still use and print it now." : saved ? "✓ Saved on this device" : "Saving…"}
                    </div>
                  </section>
                </div>
                <aside className="build-right" aria-label="Lessons and pictures">
                  <LessonPicker addedIds={[]} />
                  <Library library={library} addedIds={[]} custom={workspace.custom} />
                </aside>
              </div>
            </DndProvider>
            ) : (
              <>
            {(workspace.week || workspace.weekDay) && (
              <WeekPlanner
                week={snapshot().week}
                activeDay={workspace.weekDay}
                today={today}
                routine={routine}
                note={notice}
                onSelect={selectDay}
                onSameAsYesterday={sameAsYesterday}
                onCopyWeekdays={() => copyTo(WEEKDAYS, "Mon–Fri")}
                onCopyAll={() => copyTo(DAY_KEYS, "all days")}
                onClear={() => {
                  edit((r) => ({ ...clearDay({}, workspace.weekDay!)[workspace.weekDay!]!, title: r.title, startTime: r.startTime }));
                  showToast(`${DAY_LABELS[workspace.weekDay!].long} cleared`, true);
                }}
                onStartTime={(t) => edit((r) => ({ ...r, startTime: /^\d\d:\d\d$/.test(t) ? t : undefined }))}
                onSetup={() => setWizard(true)}
                onPreview={() => changeMode("child", true)}
              />
            )}

            <div className="studio-grid">
              <section className="panel schedule" aria-labelledby="sched-title">
                <div className="panel-head">
                  <div>
                    <span className="eyebrow">
                      {workspace.weekDay ? DAY_LABELS[workspace.weekDay].long : "Your steps"}
                    </span>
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
                  onReorder={(f, t) => edit((r) => reflow(reorderStep(r, f, t)))}
                  onRemove={(i) => edit((r) => reflow(removeStep(r, i)))}
                  onMove={(i, d) => edit((r) => reflow(moveStep(r, i, d)))}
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
                        ? "✓ Saved on this device"
                        : "Saving…"}
                </div>
              </section>
              <div className="studio-side">
                <LessonPicker
                  addedIds={routine.steps.map((c) => c.id)}
                  onAdd={(c: StepCard) => edit((r) => addStep(r, c), c.id)}
                />
                <Library
                  library={library}
                  addedIds={routine.steps.map((c) => c.id)}
                  custom={workspace.custom}
                  onAdd={(c: StepCard) => edit((r) => addStep(r, c), c.id)}
                />
              </div>
            </div>

              </>
            )}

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
        {mode === "first-then" && pair && routine.steps.length > 2 && (
          <details className="child-plan first-then-plan" open>
            <summary>Today&rsquo;s plan</summary>
            <Timetable
              routine={routine}
              index={
                ftStage === 0
                  ? routine.steps.findIndex((s) => s.id === pair.first.id)
                  : ftStage === 1
                    ? routine.steps.findIndex((s) => s.id === pair.then.id)
                    : routine.steps.length
              }
              variant="child"
            />
          </details>
        )}

        {confirmTemplate && (
          <ConfirmDialog
            title={`Switch to ${confirmTemplate.shortTitle}?`}
            body={`This replaces the steps in “${routine.title}” with the ${confirmTemplate.title.toLowerCase()} steps. You can undo straight after.`}
            confirm="Switch routine"
            alt={workspace.weekDay ? undefined : "Keep this one and add as new"}
            onConfirm={() => doSwitch(confirmTemplate.id)}
            onAlt={
              workspace.weekDay
                ? undefined
                : () =>
                    newRoutine(
                      createRoutineFromTemplate(confirmTemplate.id),
                      activeProfile(),
                    )
            }
            onCancel={() => setConfirmFor(null)}
          />
        )}
        {tileAt && gridMode && (
          <TileDialog
            ws={snapshot()}
            at={tileAt}
            onClose={() => setTileAt(null)}
            onMinutes={(id, m) => editWeek((w) => setStepMinutes(w, tileAt.day, tileAt.slot, id, m), undefined, false)}
            onTime={(id, t) => editWeek((w) => setStepTime(w, tileAt.day, tileAt.slot, id, t), undefined, false)}
            onRemoveStep={(id) => editWeek((w) => removeStepById(w, tileAt.day, tileAt.slot, id), "Step removed")}
            onRemoveTile={() => editWeek((w) => removeTile(w, tileAt.day, tileAt.slot, tileAt.tile), "Removed from this slot")}
            onMoveBy={(dir) => {
              editWeek((w) => moveTileBy(w, tileAt, dir), "Moved");
              setTileAt(null);
            }}
            onMoveTo={(day, slot, copy) => editWeek((w) => moveTile(w, tileAt, { day, slot }, copy), `${copy ? "Copied" : "Moved"} to ${DAY_LABELS[day].long}, ${slotTitle(slot)}`)}
          />
        )}
        {builder && <RoutineBuilder library={library} initial={builder.initial} onSave={saveMine} onClose={() => setBuilder(null)} />}
        {delAsk && (
          <ConfirmDialog
            title={`Delete “${delAsk.title}”?`}
            body="It will be removed from My routines. Anything already in the week stays there."
            confirm="Delete"
            onConfirm={() => dropMine(delAsk)}
            onCancel={() => setDelAsk(null)}
          />
        )}
        {dropAsk && (
          <ConfirmDialog
            title={`Move to ${DAY_LABELS[dropAsk.day].long}?`}
            body="Move it, or keep it here as well and copy it?"
            confirm="Move"
            alt="Copy"
            onConfirm={() => {
              editWeek((w) => moveTile(w, dropAsk.ref, { day: dropAsk.day, slot: dropAsk.ref.slot }, false), `Moved to ${DAY_LABELS[dropAsk.day].long}`);
              setDropAsk(null);
            }}
            onAlt={() => {
              editWeek((w) => moveTile(w, dropAsk.ref, { day: dropAsk.day, slot: dropAsk.ref.slot }, true), `Copied to ${DAY_LABELS[dropAsk.day].long}`);
              setDropAsk(null);
            }}
            onCancel={() => setDropAsk(null)}
          />
        )}
        {slotAsk && (
          <ConfirmDialog
            title="Delete this slot?"
            body="Anything in this slot across the week goes with it. You can undo straight after."
            confirm="Delete slot"
            onConfirm={() => {
              editWeek((w) => removeSlot(w, slotAsk), "Slot deleted");
              setSlotAsk(null);
            }}
            onCancel={() => setSlotAsk(null)}
          />
        )}
        <div className="wg-say" role="status" aria-live="polite">{say}</div>
        {wizard && <SetupWizard onFinish={finishSetup} onClose={closeWizard} />}
        {pendingCopy && (
          <ConfirmDialog
            title="Replace the other days?"
            body={`Some of the days in ${pendingCopy.label} already have steps. Copying ${workspace.weekDay ? DAY_LABELS[workspace.weekDay].long : "this day"} will replace them.`}
            confirm="Yes, copy"
            onConfirm={() => copyTo(pendingCopy.targets, pendingCopy.label, true)}
            onCancel={() => setPendingCopy(null)}
          />
        )}
        {toast && (
          <Toast
            message={toast.message}
            action={toast.undo && (gridMode ? weekHistory.length : history.length) ? "Undo" : undefined}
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
