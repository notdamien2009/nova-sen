import type { MyRoutine, RoutineLibrary, StepCard, Workspace } from "./types";
import { accountStorageKey } from "./nova-account-storage";

/**
 * "My routines": routines a parent builds with "+ Create your own".
 *  - Private to one learner: Workspace.mine (inside this learner's routine-studio:v1:state).
 *  - Shared with the whole family: a parent-level list (key routine-studio:v1:family-routines), so every learner sees it.
 */
export const FAMILY_ROUTINES_KEY = "routine-studio:v1:family-routines";
const rid = () => Math.random().toString(36).slice(2, 8);

export function makeMine(input: { title: string; library: RoutineLibrary; icon: string; steps: StepCard[]; shared?: boolean; id?: string }): MyRoutine {
  const steps = input.steps.map((s, i) => ({ ...s, id: s.id.replace(/~\d+$/, "") + (input.steps.findIndex((x) => x.id === s.id) === i ? "" : `~${i + 1}`) }));
  return {
    id: input.id ?? `mine-${rid()}${rid()}`,
    title: input.title.trim().slice(0, 40) || "My routine",
    library: input.library,
    icon: input.icon || "star",
    steps,
    ...(input.shared ? { shared: true } : {}),
  };
}
export const duplicateMine = (m: MyRoutine): MyRoutine => makeMine({ ...m, id: undefined, title: `${m.title} copy`.slice(0, 40), steps: m.steps });

export function loadFamilyRoutines(): MyRoutine[] {
  try {
    const raw = window.localStorage.getItem(accountStorageKey(FAMILY_ROUTINES_KEY));
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter((m) => m && typeof m.id === "string" && Array.isArray(m.steps)).map((m) => ({ ...m, shared: true })) : [];
  } catch {
    return [];
  }
}
export function saveFamilyRoutines(list: MyRoutine[]): boolean {
  try {
    window.localStorage.setItem(accountStorageKey(FAMILY_ROUTINES_KEY), JSON.stringify(list.map((m) => ({ ...m, shared: true }))));
    return true;
  } catch {
    return false;
  }
}

/** What the palette shows: this learner's own, then the family-shared ones. */
export const mineList = (ws: Pick<Workspace, "mine">, family: MyRoutine[]): MyRoutine[] => [...(ws.mine ?? []).filter((m) => !m.shared), ...family];

/** Save (add or replace) one routine, honouring its share setting. Returns the next private list and family list. */
export function upsertMine(ws: Pick<Workspace, "mine">, family: MyRoutine[], m: MyRoutine): { mine: MyRoutine[]; family: MyRoutine[] } {
  const mine = (ws.mine ?? []).filter((x) => x.id !== m.id);
  const fam = family.filter((x) => x.id !== m.id);
  return m.shared ? { mine, family: [...fam, m] } : { mine: [...mine, m], family: fam };
}
export function removeMine(ws: Pick<Workspace, "mine">, family: MyRoutine[], id: string): { mine: MyRoutine[]; family: MyRoutine[] } {
  return { mine: (ws.mine ?? []).filter((x) => x.id !== id), family: family.filter((x) => x.id !== id) };
}
