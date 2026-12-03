import type { Routine } from "./types";

// Only record steps against the active learner's explicitly pinned matching routine.
// Never export pictures, notes or routine details to any external service.
export function recordNovaRoutineStep(routine: Routine, index: number, routineId: string) {
  try {
    const key = "nova-sen:family:v2";
    const family = JSON.parse(localStorage.getItem(key) || "null");
    const learner = family?.profiles?.find((p: { id: string }) => p.id === family.active);
    const now = new Date();
    const date = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}`;
    const day = learner?.days?.[date];
    const pinned = day?.routine;
    if (!pinned || !Array.isArray(pinned.steps) || !Array.isArray(pinned.done) || !Array.isArray(day.events)) return;
    if (pinned.id !== "active" && pinned.id !== routineId) return;
    if (pinned.title !== routine.title || pinned.steps.length !== routine.steps.length || !pinned.steps.every((s: { id: string; label: string; minutes: number }, i: number) => s.id === routine.steps[i].id && s.label === routine.steps[i].label && s.minutes === routine.steps[i].minutes)) return;
    if (!Number.isInteger(index) || index < 0 || index >= routine.steps.length || pinned.done.includes(index)) return;
    pinned.done.push(index);
    const id = globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+Math.random().toString(36).slice(2);
    day.events.push({ id, type: "routine", title: `${routine.title} · ${routine.steps[index].label}`, at: now.toISOString(), status: "finished", source: "golden-steps" });
    localStorage.setItem(key, JSON.stringify(family));
  } catch { /* Original routine player remains usable if local storage is unavailable. */ }
}
