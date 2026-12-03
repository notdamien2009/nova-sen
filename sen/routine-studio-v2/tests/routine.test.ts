import { describe, it, expect } from "vitest";
import {
  createRoutineFromTemplate,
  getStepById,
  STEP_LIBRARY,
} from "../lib/data";
import * as r from "../lib/routine";
const morning = () => createRoutineFromTemplate("morning");
describe("routine", () => {
  it("morning exact order and copied cards", () => {
    const a = morning();
    expect(a.title).toBe("Morning routine");
    expect(a.steps.map((c) => c.id)).toEqual([
      "wake",
      "toilet",
      "dress",
      "breakfast",
      "teeth",
      "shoes",
      "leave",
    ]);
    a.steps[0].minutes = 20;
    expect(STEP_LIBRARY[0].minutes).toBe(5);
  });
  it("other template sequences", () => {
    expect(
      createRoutineFromTemplate("after-school").steps.map((c) => c.id),
    ).toEqual(["bag", "snack", "rest", "homework", "play", "tidy", "dinner"]);
    expect(createRoutineFromTemplate("bedtime").steps.map((c) => c.id)).toEqual(
      ["bath", "pjs", "teeth", "story", "lights", "sleep"],
    );
    expect(createRoutineFromTemplate("leaving").steps.map((c) => c.id)).toEqual(
      ["toilet", "shoes", "coat", "bag-out", "leave"],
    );
  });
  it("add and duplicate", () => {
    const a = morning();
    expect(r.addStep(a, getStepById("water")).steps.at(-1)?.id).toBe("water");
    expect(r.addStep(a, a.steps[0])).toBe(a);
  });
  it("remove boundaries", () => {
    const a = morning();
    expect(r.removeStep(a, 0).steps[0].id).toBe("toilet");
    expect(r.removeStep(a, -1)).toBe(a);
    expect(r.removeStep(a, 7)).toBe(a);
  });
  it("move boundaries", () => {
    const a = morning();
    expect(r.moveStep(a, 0, 1).steps[0].id).toBe("toilet");
    expect(r.moveStep(a, 0, -1)).toBe(a);
    expect(r.moveStep(a, 6, 1)).toBe(a);
  });
  it("minutes", () => {
    const a = morning();
    expect(r.setMinutes(a, 0, 0).steps[0].minutes).toBe(0);
    expect(r.setMinutes(a, 0, 5).steps[0].minutes).toBe(5);
    expect(r.setMinutes(a, 0, 4).steps[0].minutes).toBe(4);
    expect(r.setMinutes(a, 0, 7)).toBe(a);
  });
  it("slots", () => {
    const s = morning().steps.slice(0, 3);
    expect(r.getNowNextThen(s, 0)).toEqual({
      now: s[0],
      next: s[1],
      then: s[2],
    });
    expect(r.getNowNextThen(s, 1).then).toBeNull();
    expect(r.getNowNextThen(s, 2)).toEqual({
      now: s[2],
      next: null,
      then: null,
    });
  });
  it("pair", () => {
    const s = morning().steps;
    expect(r.getFirstThenPair([])).toBeNull();
    expect(r.getFirstThenPair(s.slice(0, 1))).toBeNull();
    expect(r.getFirstThenPair(s)).toEqual({ first: s[0], then: s[1] });
  });
  it("completion", () => {
    expect(r.isRoutineComplete(0, 0)).toBe(true);
    expect(r.isRoutineComplete(2, 2)).toBe(true);
    expect(r.isRoutineComplete(1, 3)).toBe(false);
    expect(r.nextChildIndex(0, 3)).toBe(1);
    expect(r.nextChildIndex(2, 3)).toBe(3);
  });
});
