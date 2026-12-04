import { accountStorageKey } from "./nova-account-storage";
import type { StoredState, StepCard, Routine, Workspace } from "./types";
import { iconFor, isTemplateId } from "./data";

export const STORAGE_KEY = "routine-studio:v1:state";

function normaliseCard(c: unknown): StepCard | null {
  if (!c || typeof c !== "object") return null;
  const x = c as Record<string, unknown>;
  if (typeof x.id !== "string" || typeof x.label !== "string") return null;
  if (!Number.isInteger(x.minutes) || (x.minutes as number) < 0) return null;
  const card: StepCard = {
    id: x.id,
    label: x.label,
    icon: iconFor({
      id: x.id,
      icon: typeof x.icon === "string" ? x.icon : undefined,
    }),
    minutes: x.minutes as number,
  };
  if (typeof x.photoDataUrl === "string") card.photoDataUrl = x.photoDataUrl;
  if (typeof x.category === "string") card.category = x.category;
  return card;
}

export function normaliseRoutine(r: unknown): Routine | null {
  if (!r || typeof r !== "object") return null;
  const x = r as Record<string, unknown>;
  if (typeof x.title !== "string" || !Array.isArray(x.steps)) return null;
  const steps: StepCard[] = [];
  for (const s of x.steps) {
    const c = normaliseCard(s);
    if (!c) return null;
    steps.push(c);
  }
  return {
    templateId: isTemplateId(x.templateId) ? x.templateId : "custom",
    title: x.title,
    steps,
    updatedAt:
      typeof x.updatedAt === "string" ? x.updatedAt : new Date().toISOString(),
  };
}

function normaliseWorkspace(w: unknown): Workspace | undefined {
  if (!w || typeof w !== "object") return undefined;
  const x = w as Workspace;
  if (!Array.isArray(x.routines) || !Array.isArray(x.profiles))
    return undefined;
  const routines = x.routines
    .map((s) => {
      const routine = normaliseRoutine(s?.routine);
      return routine && typeof s.id === "string"
        ? {
            id: s.id,
            profile: typeof s.profile === "string" ? s.profile : "Family",
            routine,
          }
        : null;
    })
    .filter((s): s is NonNullable<typeof s> => !!s);
  if (!routines.length) return undefined;
  const custom = (Array.isArray(x.custom) ? x.custom : [])
    .map(normaliseCard)
    .filter((c): c is StepCard => !!c);
  return {
    ...x,
    routines,
    custom,
    active: routines.some((r) => r.id === x.active) ? x.active : routines[0].id,
  };
}

export function parseState(raw: string | null): StoredState | null {
  try {
    if (!raw) return null;
    const x: unknown = JSON.parse(raw);
    if (!x || typeof x !== "object") return null;
    const a = x as Record<string, unknown>;
    if (a.version !== 1) return null;
    const routine = normaliseRoutine(a.routine);
    if (!routine) return null;
    const lastMode = ["parent", "child", "first-then"].includes(
      String(a.lastMode),
    )
      ? (a.lastMode as StoredState["lastMode"])
      : "parent";
    const theme = ["default", "dark", "high-contrast", "low-sensory"].includes(
      String(a.theme),
    )
      ? (a.theme as StoredState["theme"])
      : "default";
    return {
      version: 1,
      routine,
      lastMode,
      theme,
      collection: normaliseWorkspace(a.collection),
    };
  } catch {
    return null;
  }
}

export function loadState(): StoredState | null {
  try {
    if (typeof window === "undefined") return null;
    return parseState(window.localStorage.getItem(accountStorageKey(STORAGE_KEY)));
  } catch {
    return null;
  }
}

export function saveState(s: StoredState): boolean {
  try {
    window.localStorage.setItem(accountStorageKey(STORAGE_KEY), JSON.stringify(s)); (window as Window & { NovaAccount?: {sync?: {mark:()=>void}} }).NovaAccount?.sync?.mark();
    return true;
  } catch {
    return false;
  }
}
