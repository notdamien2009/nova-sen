import type { CatalogueLesson, SenPlan } from "./week";
import { accountStorageKey } from "./nova-account-storage";

export type Catalogue = {
  subjects: { id: string; label?: string; kind?: string; count: number; status?: string }[];
  lessons: CatalogueLesson[];
};

let cache: Promise<Catalogue> | null = null;
const getJson = (url: string) =>
  fetch(url, { cache: "no-store" }).then((r) => {
    if (!r.ok) throw new Error(url);
    return r.json();
  });
const shape = (c: { subjects?: unknown; lessons?: unknown }): Catalogue => ({
  subjects: Array.isArray(c.subjects) ? (c.subjects as Catalogue["subjects"]) : [],
  lessons: Array.isArray(c.lessons) ? (c.lessons as Catalogue["lessons"]) : [],
});
/**
 * One shared list of every lesson. Tries GET /api/lessons, then the hosted /api/lessons.json, then builds the same list in the browser
 * from /api/catalog with public/lesson-catalogue.js (so an older, still-running local server cannot leave the picker empty).
 */
export function loadCatalogue(): Promise<Catalogue> {
  if (!cache)
    cache = getJson("/api/lessons")
      .catch(() => getJson("/api/lessons.json"))
      .catch(async () => {
        const raw = await getJson("/api/catalog");
        const url: string = "/lesson-catalogue.js";
        const mod = (await import(/* webpackIgnore: true */ url)) as {
          buildLessonCatalogue: (i: { lessons: unknown; senLessons: unknown }) => { subjects?: unknown; lessons?: unknown };
        };
        return mod.buildLessonCatalogue({ lessons: raw.lessons, senLessons: raw.senLessons });
      })
      .then(shape)
      .then((c) => {
        if (!c.lessons.length) throw new Error("catalogue empty");
        return c;
      })
      .catch((e) => {
        cache = null;
        throw e;
      });
  return cache;
}

/**
 * The old SEN Connect week plan for the active learner (read only).
 * It lives in the family workspace: profiles[].senPlan, profile id = family.active.
 */
type Family = { active?: string; profiles?: { id: string; senPlan?: SenPlan; levels?: Record<string, number | string> }[] };
function readFamily(): { fam: Family; learner: string } | null {
  try {
    const raw = localStorage.getItem(accountStorageKey("nova-sen:family:v2"));
    if (!raw) return null;
    const fam = JSON.parse(raw) as Family;
    // The pointer is what every page agrees on; fall back to the family's own "active".
    const ptr = localStorage.getItem(accountStorageKey("nova-sen:active-learner"));
    return { fam, learner: ptr || fam.active || "" };
  } catch {
    return null;
  }
}
export function readSenPlan(): SenPlan | null {
  const f = readFamily();
  return f?.fam.profiles?.find((p) => p.id === f.learner)?.senPlan ?? null;
}
/** The learner's year per subject, e.g. { Maths: 3 }, so a pack starts at their level. */
export function readLevels(): Record<string, number> {
  const f = readFamily();
  const lv = f?.fam.profiles?.find((p) => p.id === f.learner)?.levels ?? {};
  return Object.fromEntries(Object.entries(lv).map(([k, v]) => [k, Number(v)]).filter(([, v]) => Number.isFinite(v)));
}
type Account = {
  NovaAccount?: {
    routines?: {
      resolve?: (step: unknown, ctx: unknown) => unknown;
      doneIds?: () => string[];
    };
  };
};
export const accountRoutines = () => (typeof window === "undefined" ? undefined : (window as Window & Account).NovaAccount?.routines);