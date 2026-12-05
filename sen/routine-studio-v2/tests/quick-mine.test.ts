import { describe, it, expect } from "vitest";
import { SUGGESTED, MORE, quickSteps, findQuick, SLOT_QUICK, fillForSlot } from "../lib/quick";
import { makeMine, upsertMine, removeMine, mineList, duplicateMine } from "../lib/mine";
import { parseState } from "../lib/storage";
import { timetable } from "../lib/week";

describe("quick picks", () => {
  it("exactly 10 suggested per Home and School tab", () => {
    expect(SUGGESTED.home).toHaveLength(10);
    expect(SUGGESTED.school).toHaveLength(10);
  });
  it("every quick pick builds real, non-empty steps with an id, label and icon", () => {
    for (const q of [...SUGGESTED.home, ...SUGGESTED.school, ...MORE.home, ...MORE.school]) {
      const steps = quickSteps(q);
      expect(steps.length, q.id).toBeGreaterThan(0);
      for (const s of steps) {
        expect(s.id, q.id).toBeTruthy();
        expect(s.label, q.id).toBeTruthy();
        expect(s.icon, q.id).toBeTruthy();
      }
    }
  });
  it("ids are unique and findable", () => {
    const all = [...SUGGESTED.home, ...SUGGESTED.school, ...MORE.home, ...MORE.school];
    expect(new Set(all.map((q) => q.id)).size).toBe(all.length);
    for (const q of all) expect(findQuick(q.id)?.id).toBe(q.id);
  });
  it("slot defaults point at real quick picks", () => {
    for (const [slot, id] of Object.entries(SLOT_QUICK)) expect(findQuick(id), slot).toBeTruthy();
    expect(fillForSlot("no-such-slot")).toBeNull();
  });
});

describe("my routines", () => {
  const steps = quickSteps(SUGGESTED.home[0]);
  it("private ones live in the learner workspace, shared ones in the family list", () => {
    const priv = makeMine({ title: "Mine", library: "home", icon: "star", steps });
    const shared = makeMine({ title: "Ours", library: "home", icon: "star", steps, shared: true });
    let ws = { mine: [] as ReturnType<typeof makeMine>[] };
    let fam: ReturnType<typeof makeMine>[] = [];
    ({ mine: ws.mine, family: fam } = upsertMine(ws, fam, priv));
    ({ mine: ws.mine, family: fam } = upsertMine(ws, fam, shared));
    expect(ws.mine.map((m) => m.id)).toEqual([priv.id]);
    expect(fam.map((m) => m.id)).toEqual([shared.id]);
    expect(mineList(ws, fam).map((m) => m.title).sort()).toEqual(["Mine", "Ours"]);
    ({ mine: ws.mine, family: fam } = removeMine(ws, fam, priv.id));
    expect(mineList(ws, fam).map((m) => m.id)).toEqual([shared.id]);
  });
  it("duplicate gets a new id and a copy title", () => {
    const m = makeMine({ title: "Morning", library: "home", icon: "star", steps });
    const d = duplicateMine(m);
    expect(d.id).not.toBe(m.id);
    expect(d.title).toBe("Morning copy");
  });
});

describe("storage normalisation and times", () => {
  it("drops bad block fields and keeps good ones", () => {
    const raw = JSON.stringify({ version: 1, routine: { templateId: "custom", title: "Mon", steps: [{ id: "a", label: "A", icon: "wake", minutes: 5, blockId: "morning", block: "Morning", blockAt: "07:30" }, { id: "b", label: "B", icon: "wake", minutes: 5, blockAt: "7:3" }], updatedAt: "2026-12-05T00:00:00Z" } });
    const s = parseState(raw);
    const st = s?.routine.steps ?? [];
    expect(st[0].blockAt).toBe("07:30");
    expect(st[1].blockAt).toBeUndefined();
  });
  it("times never cascade: only parent-set times show, others are blank", () => {
    const rows = timetable({ steps: [{ id: "a", label: "A", icon: "wake", minutes: 30, at: "08:00" }, { id: "b", label: "B", icon: "wake", minutes: 10 }, { id: "c", label: "C", icon: "wake", minutes: 5 }] });
    expect(rows.map((r) => r.start)).toEqual(["08:00", undefined, undefined]);
  });
});
