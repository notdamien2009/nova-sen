import { accountStorageKey } from "./nova-account-storage";
import type { StoredState, StepCard, Routine, Workspace, LessonRef, DayKey, PackRef, Block, Slot, MyRoutine } from "./types";
import { iconFor, isTemplateId } from "./data";

export const STORAGE_KEY = "routine-studio:v1:state";
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export function normaliseLesson(l: unknown): LessonRef | undefined {
  if (!l || typeof l !== "object") return undefined;
  const x = l as Record<string, unknown>;
  if (typeof x.id !== "string" || typeof x.title !== "string" || typeof x.subject !== "string") return undefined;
  if (x.kind !== "lesson" && x.kind !== "sen") return undefined;
  const out: LessonRef = { id: x.id.slice(0, 80), kind: x.kind, title: x.title.slice(0, 120), subject: x.subject.slice(0, 60) };
  if (typeof x.tier === "string") out.tier = x.tier.slice(0, 20);
  return out;
}

export const PACK_IDS = ["maths", "english", "science", "geography", "history", "sen", "fun", "times-tables", "spelling"] as const;
export function normalisePack(p: unknown): PackRef | undefined {
  if (!p || typeof p !== "object") return undefined;
  const x = p as Record<string, unknown>;
  if (typeof x.id !== "string" || !(PACK_IDS as readonly string[]).includes(x.id)) return undefined;
  return { id: x.id as PackRef["id"], label: typeof x.label === "string" ? x.label.slice(0, 60) : x.id };
}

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
  const lesson = normaliseLesson(x.lesson);
  if (lesson) card.lesson = lesson;
  const pack = normalisePack(x.pack);
  if (pack) card.pack = pack;
  if (typeof x.at === "string" && TIME_RE.test(x.at)) card.at = x.at;
  if (x.group && typeof x.group === "object") {
    const g = x.group as Record<string, unknown>;
    if (typeof g.id === "string" && typeof g.title === "string") card.group = { id: g.id.slice(0, 40), title: g.title.slice(0, 60) };
  }
  if (Array.isArray(x.arcadeGames)) card.arcadeGames = x.arcadeGames.filter((g): g is string => typeof g === "string").slice(0, 12);
  if (typeof x.blockId === "string") card.blockId = x.blockId.slice(0, 40);
  if (typeof x.block === "string") card.block = x.block.slice(0, 60);
  if (typeof x.blockAt === "string" && TIME_RE.test(x.blockAt)) card.blockAt = x.blockAt;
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
  let blocks: Block[] | undefined;
  if (Array.isArray(x.blocks)) {
    blocks = [];
    for (const b of x.blocks) {
      const y = b as Record<string, unknown> | null;
      if (!y || typeof y !== "object" || typeof y.id !== "string" || !Array.isArray(y.steps)) continue;
      blocks.push({
        id: y.id.slice(0, 40),
        title: typeof y.title === "string" ? y.title.slice(0, 40) : "",
        ...(typeof y.start === "string" && TIME_RE.test(y.start) ? { start: y.start } : {}),
        steps: y.steps.map(normaliseCard).filter((c): c is StepCard => !!c),
      });
    }
  }
  const startTime = typeof x.startTime === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(x.startTime) ? x.startTime : undefined;
  return {
    ...(startTime ? { startTime } : {}),
    templateId: isTemplateId(x.templateId) ? x.templateId : "custom",
    title: x.title,
    steps,
    ...(blocks ? { blocks } : {}),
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
  const DAYS: DayKey[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
  const week: Workspace["week"] = {};
  if (x.week && typeof x.week === "object") {
    for (const d of DAYS) {
      const r = normaliseRoutine((x.week as Record<string, unknown>)[d]);
      if (r) week[d] = r;
    }
  }
  const hasWeek = Object.keys(week).length > 0;
  const pending = (Array.isArray(x.pendingAdds) ? x.pendingAdds : [])
    .map((a) => {
      const step = normaliseCard(a?.step);
      return step && DAYS.includes(a.day) ? { day: a.day, step } : null;
    })
    .filter((a): a is { day: DayKey; step: StepCard } => !!a)
    .slice(0, 40);
  const { week: _w, weekDay: _d, weekSetup: _s, pendingAdds: _p, slots: _sl, mine: _m, folded: _f, dense: _dn, plannerMigrated: _pm, ...rest } = x;
  const slots: Slot[] = (Array.isArray(x.slots) ? x.slots : [])
    .filter((s): s is Slot => !!s && typeof s.id === "string" && typeof s.title === "string")
    .map((s) => ({ id: s.id.slice(0, 40), title: s.title.slice(0, 40), part: typeof s.part === "string" ? s.part.slice(0, 40) : "Morning", ...(typeof s.time === "string" && TIME_RE.test(s.time) ? { time: s.time } : {}) }))
    .slice(0, 80);
  const mine: MyRoutine[] = (Array.isArray(x.mine) ? x.mine : [])
    .filter((m): m is MyRoutine => !!m && typeof m.id === "string" && typeof m.title === "string" && Array.isArray(m.steps))
    .map((m) => ({
      id: m.id.slice(0, 60),
      title: m.title.slice(0, 40),
      library: m.library === "school" ? ("school" as const) : ("home" as const),
      icon: typeof m.icon === "string" ? m.icon.slice(0, 40) : "star",
      steps: m.steps.map(normaliseCard).filter((c): c is StepCard => !!c),
      ...(m.shared ? { shared: true } : {}),
    }))
    .slice(0, 60);
  return {
    ...rest,
    ...(slots.length ? { slots } : {}),
    ...(mine.length ? { mine } : {}),
    ...(Array.isArray(x.folded) ? { folded: x.folded.filter((p): p is string => typeof p === "string").slice(0, 12) } : {}),
    ...(x.dense === true ? { dense: true } : {}),
    ...(x.plannerMigrated === true ? { plannerMigrated: true } : {}),
    routines,
    custom,
    active: routines.some((r) => r.id === x.active) ? x.active : routines[0].id,
    ...(hasWeek ? { week } : {}),
    ...(hasWeek && DAYS.includes(x.weekDay as DayKey) ? { weekDay: x.weekDay } : {}),
    ...(typeof x.weekSetup === "boolean" ? { weekSetup: x.weekSetup } : {}),
    ...(pending.length ? { pendingAdds: pending } : {}),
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
