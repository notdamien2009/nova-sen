import type { Block, DayKey, Routine, Slot, StepCard, Workspace } from "./types";
import { DAY_KEYS, blankDay } from "./week";

/**
 * The week grid (pure functions, no browser APIs).
 *
 * STORAGE (per learner, inside StoredState.collection):
 *   collection.slots            Slot[]   the ROWS, shared by all seven days: { id, title, part, time? }   time is "HH:MM" or absent
 *   collection.week[day].blocks Block[]  that day's CELLS, one per slot (same id as the slot), each a list of StepCards
 *   collection.week[day].steps  StepCard[]  the flat list, derived (flatten) - this is what child mode, My Day and Today Board read,
 *                                        top to bottom. Each step carries blockId / block (slot title) and, on a slot's first step, blockAt.
 * A ready-made routine dropped into a slot becomes several steps sharing step.group = { id, title } (one tile in the grid).
 * Times are NEVER calculated: they are blank unless the parent sets a slot time or a step time.
 */
export const LEGACY_SLOT: Slot = { id: "existing-plan", title: "Existing plan", part: "My plan" };
export const PARTS = ["Morning", "School day", "Afternoon", "Evening", "Bedtime"];
export const DEFAULT_SLOTS: Slot[] = [
  { id: "morning", title: "Morning", part: "Morning" },
  { id: "leaving", title: "Leaving for school", part: "Morning" },
  { id: "arrive", title: "Arrive at school", part: "School day" },
  { id: "lesson-1", title: "Lesson 1", part: "School day" },
  { id: "break", title: "Break", part: "School day" },
  { id: "lesson-2", title: "Lesson 2", part: "School day" },
  { id: "lunch", title: "Lunch", part: "School day" },
  { id: "lesson-3", title: "Lesson 3", part: "School day" },
  { id: "going-home", title: "Going home", part: "School day" },
  { id: "after-school", title: "After school", part: "Afternoon" },
  { id: "dinner", title: "Dinner", part: "Evening" },
  { id: "bedtime", title: "Bedtime", part: "Bedtime" },
];
/** Which rows each kind of day uses ("Set up my week"). */
export const DAY_KINDS: { id: string; title: string; blurb: string; slots: string[]; days: DayKey[] }[] = [
  { id: "whole", title: "Whole day", blurb: "Home morning, leaving for school, school, then home and bedtime.", slots: DEFAULT_SLOTS.map((s) => s.id), days: ["mon", "tue", "wed", "thu", "fri"] },
  { id: "school", title: "School day", blurb: "Arrive, lessons, break and lunch, then going home.", slots: ["arrive", "lesson-1", "break", "lesson-2", "lunch", "lesson-3", "going-home"], days: ["mon", "tue", "wed", "thu", "fri"] },
  { id: "home", title: "Home day", blurb: "Morning, learning, lunch, afternoon and bedtime.", slots: ["morning", "lesson-1", "lunch", "lesson-2", "after-school", "dinner", "bedtime"], days: ["sat", "sun"] },
];

const rid = () => Math.random().toString(36).slice(2, 8);
export const newSlotId = () => `s-${rid()}`;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
export const slotsOf = (ws: Pick<Workspace, "slots">): Slot[] => (ws.slots && ws.slots.length ? ws.slots : DEFAULT_SLOTS);

/* ---------- derive ---------- */
export function flatten(blocks: Block[]): StepCard[] {
  const out: StepCard[] = [];
  for (const b of blocks)
    b.steps.forEach((s, i) => {
      const c: StepCard = { ...s, blockId: b.id, block: b.title };
      if (i === 0 && b.start) c.blockAt = b.start;
      else delete c.blockAt;
      out.push(c);
    });
  return out;
}
const clean = (s: StepCard): StepCard => {
  const { blockId: _a, block: _b, blockAt: _c, ...rest } = s;
  return rest;
};

/** Make a day match the slots: one block per slot (in slot order), flat steps re-derived. Steps written by other code (flat) are kept. */
export function syncDay(r: Routine, slots: Slot[]): Routine {
  const ids = new Set(slots.map((s) => s.id));
  const have = new Map<string, StepCard[]>();
  const stamped = (s: StepCard) => s.blockId !== undefined || s.block !== undefined || s.blockAt !== undefined;
  for (const b of r.blocks ?? []) have.set(b.id, b.steps.some(stamped) ? b.steps.map(clean) : b.steps);
  const known = new Set<string>();
  for (const list of have.values()) for (const s of list) known.add(s.id);
  const loose: StepCard[] = [];
  for (const s of r.steps) {
    if (known.has(s.id)) continue;
    const target = s.blockId && ids.has(s.blockId) ? s.blockId : r.blocks ? "" : LEGACY_SLOT.id;
    if (target && ids.has(target)) have.set(target, [...(have.get(target) ?? []), clean(s)]);
    else loose.push(clean(s));
  }
  // Steps from a removed row, or added flat by other code: keep them in the first lesson row for lessons, else the last row.
  const lastId = slots[slots.length - 1]?.id;
  const lessonId = slots.find((s) => /^lesson/i.test(s.id) || /^lesson/i.test(s.title))?.id ?? lastId;
  for (const b of r.blocks ?? []) if (!ids.has(b.id) && b.steps.length) loose.push(...b.steps.map(clean));
  for (const s of loose) {
    const t = (s.lesson || s.pack ? lessonId : lastId) as string;
    if (t) have.set(t, [...(have.get(t) ?? []), s]);
  }
  const blocks: Block[] = slots.map((s) => ({ id: s.id, title: s.title, ...(s.time ? { start: s.time } : {}), steps: have.get(s.id) ?? [] }));
  return { ...r, blocks, steps: flatten(blocks) };
}

/** Bring a whole workspace into grid shape. Old flat days become the "Existing plan" row; nothing is lost. */
export function migrateWorkspace(ws: Workspace): Workspace {
  let slots = ws.slots && ws.slots.length ? ws.slots : null;
  if (!slots) {
    const legacy = DAY_KEYS.some((d) => {
      const r = ws.week?.[d];
      return !!r && !r.blocks && r.steps.length > 0;
    });
    slots = legacy ? [LEGACY_SLOT, ...DEFAULT_SLOTS] : DEFAULT_SLOTS;
  }
  const week = { ...(ws.week ?? {}) };
  for (const d of DAY_KEYS) if (week[d]) week[d] = syncDay(week[d]!, slots);
  return { ...ws, slots, week };
}
export const syncWeek = (ws: Workspace): Workspace => migrateWorkspace(ws);

/* ---------- tiles (what the grid shows in a cell) ---------- */
export type Tile = { key: string; steps: StepCard[]; group?: StepCard["group"]; start: number; label: string };
export function tilesOf(steps: StepCard[]): Tile[] {
  const out: Tile[] = [];
  steps.forEach((s, i) => {
    const last = out[out.length - 1];
    if (s.group && last && last.group?.id === s.group.id) last.steps.push(s);
    else out.push({ key: s.group ? s.group.id : s.id, steps: [s], group: s.group, start: i, label: s.group ? s.group.title : s.label });
  });
  return out;
}
export const cellOf = (ws: Workspace, day: DayKey, slot: string): StepCard[] =>
  ws.week?.[day]?.blocks?.find((b) => b.id === slot)?.steps ?? [];

/* ---------- editing ---------- */
const stamp = () => new Date().toISOString();
function mapDay(ws: Workspace, day: DayKey, fn: (blocks: Block[]) => Block[]): Workspace {
  const base = syncWeek(ws);
  const r = base.week?.[day] ?? blankDay(day);
  const synced = syncDay(r, slotsOf(base));
  const blocks = fn(synced.blocks ?? []);
  return { ...base, week: { ...base.week, [day]: { ...synced, blocks, steps: flatten(blocks), updatedAt: stamp() } } };
}
const baseId = (id: string) => id.replace(/~\d+$/, "");
const taken = (blocks: Block[]) => new Set(blocks.flatMap((b) => b.steps.map((s) => s.id)));
function uniq(id: string, used: Set<string>): string {
  const b = baseId(id);
  if (!used.has(b)) {
    used.add(b);
    return b;
  }
  let n = 2;
  while (used.has(`${b}~${n}`)) n++;
  used.add(`${b}~${n}`);
  return `${b}~${n}`;
}
export const newGroupId = () => `g-${rid()}${rid()}`;
function place(blocks: Block[], slot: string, steps: StepCard[], index: number | undefined, group?: { title: string }): Block[] {
  const used = taken(blocks);
  const gid = group ? { id: newGroupId(), title: group.title } : undefined;
  const regroup = new Map<string, { id: string; title: string }>();
  const fresh = steps.map((s) => {
    const c = clean({ ...s });
    c.id = uniq(c.id, used);
    if (gid) c.group = gid;
    else if (c.group) {
      if (!regroup.has(c.group.id)) regroup.set(c.group.id, { id: newGroupId(), title: c.group.title });
      c.group = regroup.get(c.group.id);
    }
    return c;
  });
  return blocks.map((b) => {
    if (b.id !== slot) return b;
    const cell = [...b.steps];
    const tiles = tilesOf(cell);
    const at = index === undefined || index >= tiles.length ? cell.length : tiles[Math.max(0, index)].start;
    cell.splice(at, 0, ...fresh);
    return { ...b, steps: cell };
  });
}
export function addTiles(ws: Workspace, day: DayKey, slot: string, steps: StepCard[], opts: { group?: { title: string }; index?: number } = {}): Workspace {
  if (!steps.length) return ws;
  return mapDay(ws, day, (blocks) => (blocks.some((b) => b.id === slot) ? place(blocks, slot, steps, opts.index, opts.group) : blocks));
}
export function removeTile(ws: Workspace, day: DayKey, slot: string, tile: number): Workspace {
  return mapDay(ws, day, (blocks) =>
    blocks.map((b) => {
      if (b.id !== slot) return b;
      const t = tilesOf(b.steps)[tile];
      if (!t) return b;
      return { ...b, steps: b.steps.filter((_, i) => i < t.start || i >= t.start + t.steps.length) };
    }),
  );
}
export type CellRef = { day: DayKey; slot: string; tile: number };
export type DropRef = { day: DayKey; slot: string; index?: number };
/** Move (or copy) one tile to another place: another position, slot or day. */
export function moveTile(ws: Workspace, from: CellRef, to: DropRef, copy = false): Workspace {
  const base = syncWeek(ws);
  const src = tilesOf(cellOf(base, from.day, from.slot))[from.tile];
  if (!src) return ws;
  const steps = src.steps;
  let next = base;
  let index = to.index;
  if (!copy) {
    if (from.day === to.day && from.slot === to.slot && index !== undefined && index > from.tile) index -= 1;
    next = removeTile(next, from.day, from.slot, from.tile);
  }
  return mapDay(next, to.day, (blocks) => (blocks.some((b) => b.id === to.slot) ? place(blocks, to.slot, steps, index) : blocks));
}
/** Up or down: within the slot, and across into the neighbouring slot at the ends. */
export function moveTileBy(ws: Workspace, from: CellRef, dir: -1 | 1): Workspace {
  const base = syncWeek(ws);
  const slots = slotsOf(base);
  const tiles = tilesOf(cellOf(base, from.day, from.slot));
  const t = from.tile + dir;
  if (t >= 0 && t < tiles.length) return moveTile(base, from, { day: from.day, slot: from.slot, index: dir === 1 ? t + 1 : t });
  const si = slots.findIndex((s) => s.id === from.slot) + dir;
  if (si < 0 || si >= slots.length) return ws;
  return moveTile(base, from, { day: from.day, slot: slots[si].id, index: dir === 1 ? 0 : undefined });
}
export function setStepMinutes(ws: Workspace, day: DayKey, slot: string, stepId: string, minutes: number): Workspace {
  return mapDay(ws, day, (blocks) => blocks.map((b) => (b.id === slot ? { ...b, steps: b.steps.map((s) => (s.id === stepId ? { ...s, minutes } : s)) } : b)));
}
export function setStepTime(ws: Workspace, day: DayKey, slot: string, stepId: string, time: string): Workspace {
  return mapDay(ws, day, (blocks) =>
    blocks.map((b) =>
      b.id === slot
        ? { ...b, steps: b.steps.map((s) => (s.id === stepId ? (TIME.test(time) ? { ...s, at: time } : (({ at: _x, ...r }) => r)(s)) : s)) }
        : b,
    ),
  );
}
export function removeStepById(ws: Workspace, day: DayKey, slot: string, stepId: string): Workspace {
  return mapDay(ws, day, (blocks) => blocks.map((b) => (b.id === slot ? { ...b, steps: b.steps.filter((s) => s.id !== stepId) } : b)));
}

/* ---------- rows ---------- */
const withSlots = (ws: Workspace, slots: Slot[]) => syncWeek({ ...syncWeek(ws), slots });
export function addSlot(ws: Workspace, afterId: string | null, part?: string, title = "New slot"): { ws: Workspace; id: string } {
  const slots = [...slotsOf(syncWeek(ws))];
  const i = afterId ? slots.findIndex((s) => s.id === afterId) : slots.length - 1;
  const id = newSlotId();
  const p = part ?? slots[i]?.part ?? PARTS[0];
  slots.splice(i + 1, 0, { id, title, part: p });
  return { ws: withSlots(ws, slots), id };
}
export function renameSlot(ws: Workspace, id: string, title: string): Workspace {
  title = title.trim().slice(0, 40);
  if (!title) return ws;
  return withSlots(ws, slotsOf(syncWeek(ws)).map((s) => (s.id === id ? { ...s, title } : s)));
}
export function setSlotTime(ws: Workspace, id: string, time: string): Workspace {
  return withSlots(ws, slotsOf(syncWeek(ws)).map((s) => (s.id === id ? (TIME.test(time) ? { ...s, time } : (({ time: _t, ...r }) => r)(s)) : s)));
}
export function removeSlot(ws: Workspace, id: string): Workspace {
  const slots = slotsOf(syncWeek(ws)).filter((s) => s.id !== id);
  if (!slots.length) return ws;
  // The tiles in that row go with it (the parent is asked first, and can undo).
  let next = syncWeek(ws);
  const week = { ...next.week };
  for (const d of DAY_KEYS) {
    const r = week[d];
    if (r?.blocks) {
      const blocks = r.blocks.map((b) => (b.id === id ? { ...b, steps: [] } : b));
      week[d] = { ...r, blocks, steps: flatten(blocks) };
    }
  }
  next = { ...next, week };
  return withSlots(next, slots);
}
export function moveSlot(ws: Workspace, id: string, dir: -1 | 1): Workspace {
  const slots = [...slotsOf(syncWeek(ws))];
  const i = slots.findIndex((s) => s.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= slots.length) return ws;
  const moved = { ...slots[i], part: slots[j].part };
  slots.splice(i, 1);
  slots.splice(j, 0, moved);
  return withSlots(ws, slots);
}
/** Drop a row before another row (drag a row to a new place). */
export function reorderSlot(ws: Workspace, id: string, beforeId: string | null): Workspace {
  const slots = [...slotsOf(syncWeek(ws))];
  const i = slots.findIndex((s) => s.id === id);
  if (i < 0 || id === beforeId) return ws;
  const [m] = slots.splice(i, 1);
  const j = beforeId ? slots.findIndex((s) => s.id === beforeId) : slots.length;
  const part = beforeId ? slots[j]?.part ?? m.part : slots[slots.length - 1]?.part ?? m.part;
  slots.splice(j < 0 ? slots.length : j, 0, { ...m, part });
  return withSlots(ws, slots);
}
export function setSlotPart(ws: Workspace, id: string, part: string): Workspace {
  return withSlots(ws, slotsOf(syncWeek(ws)).map((s) => (s.id === id ? { ...s, part } : s)));
}
export const partsOf = (slots: Slot[]): { part: string; slots: Slot[] }[] => {
  const out: { part: string; slots: Slot[] }[] = [];
  for (const s of slots) {
    const last = out[out.length - 1];
    if (last && last.part === s.part) last.slots.push(s);
    else out.push({ part: s.part, slots: [s] });
  }
  return out;
};

/* ---------- copy ---------- */
function cloneBlocks(blocks: Block[]): Block[] {
  const map = new Map<string, { id: string; title: string }>();
  return blocks.map((b) => ({
    ...b,
    steps: b.steps.map((s) => {
      const c = { ...s };
      if (c.group) {
        if (!map.has(c.group.id)) map.set(c.group.id, { id: newGroupId(), title: c.group.title });
        c.group = map.get(c.group.id);
      }
      return c;
    }),
  }));
}
export function copyColumn(ws: Workspace, from: DayKey, to: DayKey[]): Workspace {
  const base = syncWeek(ws);
  const src = base.week?.[from];
  if (!src?.blocks) return base;
  let next = base;
  for (const d of to.filter((x) => x !== from)) {
    next = mapDay(next, d, () => cloneBlocks(src.blocks!));
  }
  return next;
}
export function copyRow(ws: Workspace, slot: string, from: DayKey, to: DayKey[] = DAY_KEYS): Workspace {
  const base = syncWeek(ws);
  const steps = cellOf(base, from, slot);
  let next = base;
  for (const d of to.filter((x) => x !== from)) {
    next = mapDay(next, d, (blocks) => {
      const fresh = cloneBlocks([{ id: slot, title: "", steps }])[0].steps;
      const cleared = blocks.map((b) => (b.id === slot ? { ...b, steps: [] } : b));
      return place(cleared, slot, fresh, undefined);
    });
  }
  return next;
}
export function clearColumn(ws: Workspace, day: DayKey): Workspace {
  return mapDay(ws, day, (blocks) => blocks.map((b) => ({ ...b, steps: [] })));
}
/** Days that already have tiles (to warn before a copy replaces them). */
export const filledDays = (ws: Workspace, days: DayKey[], except?: DayKey): DayKey[] =>
  days.filter((d) => d !== except && (ws.week?.[d]?.steps.length ?? 0) > 0);

/** Fill days from a kind of day ("Whole day", "School day", "Home day"): only rows used, empty cells, no times. Keeps tiles that are already there. */
export function applyDayKind(ws: Workspace, kindId: string, days: DayKey[], fill?: (slotId: string) => { steps: StepCard[]; title: string } | null): Workspace {
  const kind = DAY_KINDS.find((k) => k.id === kindId);
  let next = syncWeek(ws);
  const have = new Set(slotsOf(next).map((s) => s.id));
  const slots = [...slotsOf(next)];
  for (const id of kind?.slots ?? []) if (!have.has(id)) {
    const d = DEFAULT_SLOTS.find((s) => s.id === id);
    if (d) slots.push(d);
  }
  next = withSlots(next, slots);
  for (const d of days) {
    for (const id of kind?.slots ?? []) {
      const f = fill?.(id);
      if (f && f.steps.length && cellOf(next, d, id).length === 0) next = addTiles(next, d, id, f.steps, { group: { title: f.title } });
    }
    if (!next.week?.[d]) next = mapDay(next, d, (b) => b);
  }
  return next;
}