import { describe, expect, it } from "vitest";
import type { Workspace } from "../lib/types";
import { defaultWorkspace } from "../lib/workspace";
import { createRoutineFromTemplate, getStepById, STEP_LIBRARY } from "../lib/data";
import { blankDay } from "../lib/week";
import {
  DEFAULT_SLOTS, LEGACY_SLOT, addSlot, addTiles, applyDayKind, cellOf, clearColumn, copyColumn, copyRow, flatten, migrateWorkspace, moveSlot, moveTile, moveTileBy,
  removeSlot, removeStepById, removeTile, renameSlot, reorderSlot, setSlotTime, setStepTime, slotsOf, syncDay, syncWeek, tilesOf,
} from "../lib/grid";
import { MORE, SUGGESTED, fillForSlot, quickSteps } from "../lib/quick";
import { duplicateMine, makeMine, mineList, removeMine, upsertMine } from "../lib/mine";
import { normaliseRoutine, parseState, STORAGE_KEY } from "../lib/storage";

const ws = (): Workspace => syncWeek({ ...defaultWorkspace(createRoutineFromTemplate("morning")), week: { mon: blankDay("mon") }, weekDay: "mon" });
const steps = (...ids: string[]) => ids.map((i) => ({ ...getStepById(i) }));

describe("quick picks", () => {
  it("has exactly 10 suggested per tab, in the agreed order", () => {
    expect(SUGGESTED.home.map((q) => q.title)).toEqual(["Morning", "Getting dressed", "Breakfast", "Brush teeth", "Leaving for school", "After school", "Homework or quiet time", "Screen time ending", "Bath time", "Bedtime"]);
    expect(SUGGESTED.school.map((q) => q.title)).toEqual(["Arrive at school", "Any lesson", "Get ready for maths", "Get ready for PE", "Break time", "Get ready for lunch", "Move rooms", "Quiet break", "Spelling / Times Tables", "Get ready to go home"]);
  });
  it("every quick pick resolves to real steps with no gaps", () => {
    const all = [...SUGGESTED.home, ...SUGGESTED.school, ...MORE.home, ...MORE.school];
    expect(new Set(all.map((q) => q.id)).size).toBe(all.length);
    for (const q of all) {
      const s = quickSteps(q);
      expect(s.length, q.title).toBeGreaterThan(0);
      for (const id of q.ids ?? []) expect(STEP_LIBRARY.some((c) => c.id === id), `${q.title}: ${id}`).toBe(true);
      expect(s.every((x) => x.minutes >= 0 && !x.at)).toBe(true); // never pre-filled times
    }
  });
  it("Spelling / Times Tables adds the two auto-progress packs", () => {
    const q = SUGGESTED.school.find((x) => x.id === "spelling-times-tables")!;
    expect(quickSteps(q).map((s) => s.pack?.id)).toEqual(["spelling", "times-tables"]);
  });
  it("has the Leaving for school and Going home routines", () => {
    expect(fillForSlot("leaving")?.title).toBe("Leaving for school");
    expect(fillForSlot("going-home")?.title).toBe("Get ready to go home");
  });
});

describe("week grid", () => {
  it("starts with one whole-day set of rows, Home and School mixed, each day an empty cell per slot", () => {
    const w = ws();
    expect(slotsOf(w).map((s) => s.title)).toEqual(DEFAULT_SLOTS.map((s) => s.title));
    expect(w.week!.mon!.blocks!.length).toBe(DEFAULT_SLOTS.length);
    expect(w.week!.mon!.steps).toEqual([]);
  });
  it("adds tiles at the end or at a position and never replaces", () => {
    let w = ws();
    w = addTiles(w, "mon", "morning", steps("wake", "dress"), { group: { title: "Morning" } });
    w = addTiles(w, "mon", "morning", steps("breakfast"));
    w = addTiles(w, "mon", "morning", steps("teeth"), { index: 0 });
    const tiles = tilesOf(cellOf(w, "mon", "morning"));
    expect(tiles.map((t) => t.label)).toEqual([getStepById("teeth").label, "Morning", getStepById("breakfast").label]);
    expect(tiles[1].steps).toHaveLength(2);
    expect(w.week!.mon!.steps).toHaveLength(4);
  });
  it("the same routine twice in one day gets unique step ids", () => {
    let w = ws();
    w = addTiles(w, "mon", "morning", steps("wake"));
    w = addTiles(w, "mon", "break", steps("wake"));
    const ids = w.week!.mon!.steps.map((s) => s.id);
    expect(new Set(ids).size).toBe(2);
  });
  it("moves a tile between slots and days, or copies it", () => {
    let w = addTiles(ws(), "mon", "morning", steps("wake"));
    const moved = moveTile(w, { day: "mon", slot: "morning", tile: 0 }, { day: "tue", slot: "lunch" });
    expect(cellOf(moved, "mon", "morning")).toHaveLength(0);
    expect(cellOf(moved, "tue", "lunch")).toHaveLength(1);
    const copied = moveTile(w, { day: "mon", slot: "morning", tile: 0 }, { day: "tue", slot: "lunch" }, true);
    expect(cellOf(copied, "mon", "morning")).toHaveLength(1);
    expect(cellOf(copied, "tue", "lunch")).toHaveLength(1);
  });
  it("up/down crosses slots and keeps all tiles", () => {
    const w = addTiles(ws(), "mon", "morning", steps("wake"));
    const down = moveTileBy(w, { day: "mon", slot: "morning", tile: 0 }, 1);
    expect(cellOf(down, "mon", "leaving")).toHaveLength(1);
    expect(down.week!.mon!.steps).toHaveLength(1);
  });
  it("removes a tile or one step of it", () => {
    let w = addTiles(ws(), "mon", "morning", steps("wake", "dress"), { group: { title: "Morning" } });
    w = removeStepById(w, "mon", "morning", "wake");
    expect(cellOf(w, "mon", "morning")).toHaveLength(1);
    w = removeTile(w, "mon", "morning", 0);
    expect(w.week!.mon!.steps).toHaveLength(0);
  });
  it("supports unlimited rows: add between, rename, time, move, reorder, delete", () => {
    let w = ws();
    for (let i = 0; i < 20; i++) w = addSlot(w, "lunch").ws;
    expect(slotsOf(w).length).toBe(DEFAULT_SLOTS.length + 20);
    const a = addSlot(w, "morning", undefined, "Snack");
    w = renameSlot(a.ws, a.id, "Snack time");
    expect(slotsOf(w)[slotsOf(w).findIndex((s) => s.id === "morning") + 1].title).toBe("Snack time");
    w = setSlotTime(w, a.id, "08:15");
    expect(slotsOf(w).find((s) => s.id === a.id)!.time).toBe("08:15");
    w = setSlotTime(w, a.id, "");
    expect(slotsOf(w).find((s) => s.id === a.id)!.time).toBeUndefined();
    w = moveSlot(w, a.id, 1);
    w = reorderSlot(w, a.id, "morning");
    expect(slotsOf(w)[0].id).toBe(a.id);
    w = removeSlot(w, a.id);
    expect(slotsOf(w).some((s) => s.id === a.id)).toBe(false);
  });
  it("times are only what the parent sets: blank by default, and no cascade into the flat steps", () => {
    let w = addTiles(ws(), "mon", "morning", steps("wake", "dress"));
    expect(w.week!.mon!.steps.every((s) => !s.at && !s.blockAt)).toBe(true);
    w = setStepTime(w, "mon", "morning", "dress", "07:45");
    expect(w.week!.mon!.steps.map((s) => s.at)).toEqual([undefined, "07:45"]);
    w = setSlotTime(w, "morning", "07:30");
    expect(w.week!.mon!.steps.map((s) => s.blockAt)).toEqual(["07:30", undefined]);
  });
  it("copies a column and a row, and clears a column", () => {
    let w = addTiles(ws(), "mon", "morning", steps("wake"));
    w = addTiles(w, "mon", "lunch", steps("dinner"));
    const cols = copyColumn(w, "mon", ["tue", "wed"]);
    expect(cols.week!.tue!.steps).toHaveLength(2);
    const row = copyRow(w, "morning", "mon");
    expect(cellOf(row, "sun", "morning")).toHaveLength(1);
    expect(cellOf(row, "sun", "lunch")).toHaveLength(0);
    expect(clearColumn(cols, "tue").week!.tue!.steps).toHaveLength(0);
  });
  it("applyDayKind fills only empty cells and never prefills times", () => {
    let w = addTiles(ws(), "mon", "morning", steps("wake"));
    w = applyDayKind(w, "whole", ["mon", "tue"], fillForSlot);
    expect(cellOf(w, "mon", "morning")).toHaveLength(1); // kept
    expect(cellOf(w, "tue", "morning").length).toBeGreaterThan(1);
    expect(cellOf(w, "tue", "arrive").length).toBeGreaterThan(0);
    expect(cellOf(w, "tue", "lesson-1")).toHaveLength(0);
    expect(w.week!.tue!.steps.every((s) => !s.at && !s.blockAt)).toBe(true);
  });
  it("migrates a flat day into an 'Existing plan' row without losing anything", () => {
    const base = defaultWorkspace(createRoutineFromTemplate("morning"));
    const flat = createRoutineFromTemplate("bedtime");
    const m = migrateWorkspace({ ...base, week: { mon: flat }, weekDay: "mon" });
    expect(slotsOf(m)[0].id).toBe(LEGACY_SLOT.id);
    expect(m.week!.mon!.steps.map((s) => s.id).sort()).toEqual(flat.steps.map((s) => s.id).sort());
    expect(cellOf(m, "mon", LEGACY_SLOT.id)).toHaveLength(flat.steps.length);
  });
  it("syncDay keeps steps added flat by other code", () => {
    const w = ws();
    const r = { ...w.week!.mon!, steps: [...w.week!.mon!.steps, getStepById("wake")] };
    expect(syncDay(r, slotsOf(w)).steps).toHaveLength(1);
    expect(flatten(syncDay(r, slotsOf(w)).blocks!)).toHaveLength(1);
  });
});

describe("my routines", () => {
  it("saves privately for one learner or shares with the family list", () => {
    const m = makeMine({ title: "Swimming bag", library: "home", icon: "bag", steps: steps("wake", "wake") });
    expect(new Set(m.steps.map((s) => s.id)).size).toBe(2);
    let r = upsertMine({ mine: [] }, [], m);
    expect(r.mine).toHaveLength(1);
    expect(r.family).toHaveLength(0);
    r = upsertMine({ mine: r.mine }, r.family, { ...m, shared: true });
    expect(r.mine).toHaveLength(0);
    expect(r.family).toHaveLength(1);
    expect(mineList({ mine: [] }, r.family)).toHaveLength(1); // another learner still sees it
    expect(duplicateMine(m).title).toBe("Swimming bag copy");
    expect(removeMine({ mine: [m] }, [], m.id).mine).toHaveLength(0);
  });
});

describe("storage keeps the grid", () => {
  it("round-trips slots, blocks, groups, times, mine, folded and dense", () => {
    let w = addTiles(ws(), "mon", "morning", steps("wake", "dress"), { group: { title: "Morning" } });
    w = setSlotTime(w, "morning", "07:30");
    w = { ...w, folded: ["Evening"], dense: true, mine: [makeMine({ title: "X", library: "home", icon: "star", steps: steps("wake") })] };
    const raw = JSON.stringify({ version: 1, routine: w.week!.mon, lastMode: "parent", theme: "default", collection: w });
    const out = parseState(raw)!;
    const c = out.collection!;
    expect(c.slots).toEqual(w.slots);
    expect(c.folded).toEqual(["Evening"]);
    expect(c.dense).toBe(true);
    expect(c.mine![0].title).toBe("X");
    expect(c.week!.mon!.blocks!.find((b) => b.id === "morning")!.steps).toHaveLength(2);
    expect(c.week!.mon!.steps[0].group?.title).toBe("Morning");
    expect(c.week!.mon!.steps[0].blockAt).toBe("07:30");
    expect(normaliseRoutine(w.week!.mon)!.blocks).toHaveLength(DEFAULT_SLOTS.length);
    expect(STORAGE_KEY).toBe("routine-studio:v1:state");
  });
});
