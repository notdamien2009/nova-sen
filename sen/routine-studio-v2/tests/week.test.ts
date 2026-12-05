import { describe, it, expect } from "vitest";
import { createRoutineFromTemplate, getStepById } from "../lib/data";
import { parseState } from "../lib/storage";
import { defaultWorkspace } from "../lib/workspace";
import { reorderStep, moveStep, removeStep } from "../lib/routine";
import {
  DAY_KEYS, WEEKDAYS, WEEKEND, STARTERS, SUBJECTS,
  blankDay, clearDay, copyDay, daysWithSteps, dayKeyOf, fillDays, hasSenPlan, lessonHref, lessonStep,
  refFromRecord, reflow, starterRoutine, summary, timetable, weekFromRoutine, weekFromSenPlan, yesterdayOf,
  type SenPlan,
} from "../lib/week";

const morning = () => createRoutineFromTemplate("morning");

describe("week helpers", () => {
  it("day keys follow the JS weekday and wrap yesterday", () => {
    expect(dayKeyOf(new Date(2026, 11, 7))).toBe("mon");
    expect(dayKeyOf(new Date(2026, 11, 6))).toBe("sun");
    expect(yesterdayOf("mon")).toBe("sun");
    expect(yesterdayOf("wed")).toBe("tue");
  });
  it("the existing single routine fills every day without losing steps", () => {
    const r = morning();
    const week = weekFromRoutine(r);
    expect(Object.keys(week).sort()).toEqual([...DAY_KEYS].sort());
    for (const d of DAY_KEYS) expect(week[d]!.steps.map((s) => s.id)).toEqual(r.steps.map((s) => s.id));
    week.mon!.steps.pop();
    expect(week.tue!.steps.length).toBe(r.steps.length); // independent copies
  });
  it("copy, clear and warn-before-replace", () => {
    let week = fillDays({}, morning(), ["mon"]);
    week = copyDay(week, "mon", WEEKDAYS);
    for (const d of WEEKDAYS) expect(week[d]!.steps.length).toBeGreaterThan(0);
    expect(week.sat).toBeUndefined();
    expect(daysWithSteps(week, WEEKDAYS, "mon")).toEqual(["tue", "wed", "thu", "fri"]);
    expect(daysWithSteps(week, WEEKEND, "mon")).toEqual([]);
    week = clearDay(week, "tue");
    expect(week.tue!.steps).toEqual([]);
    expect(week.wed!.steps.length).toBeGreaterThan(0);
    expect(summary(week.mon).count).toBe(week.mon!.steps.length);
  });
  it("timetable: times are only ever the ones a parent set, nothing cascades", () => {
    const r = { ...blankDay("mon"), startTime: "09:00", steps: [getStepById("wake"), getStepById("dress"), { ...getStepById("breakfast"), at: "10:30" }, getStepById("teeth")] };
    const rows = timetable(r);
    expect(rows.map((x) => x.start)).toEqual([undefined, undefined, "10:30", undefined]);
    expect(rows.every((x) => !("end" in x))).toBe(true);
    expect(timetable({ steps: [getStepById("wake")] })[0].start).toBeUndefined();
  });
  it("reflow no longer touches a parent's times", () => {
    const r = { ...blankDay("mon"), steps: [{ ...getStepById("wake"), at: "08:15" }, { ...getStepById("dress"), at: "09:00" }] };
    expect(reflow(r)).toBe(r);
  });
  it("reorder, move and remove keep ids unique", () => {
    const r = morning();
    const ids = r.steps.map((s) => s.id);
    expect(reorderStep(r, 0, 2).steps.map((s) => s.id).sort()).toEqual([...ids].sort());
    expect(reorderStep(r, 0, 2).steps[2].id).toBe(ids[0]);
    expect(reorderStep(r, 1, 1)).toBe(r);
    expect(reorderStep(r, -1, 2)).toBe(r);
    expect(moveStep(r, 0, 1).steps[1].id).toBe(ids[0]);
    expect(removeStep(r, 0).steps.length).toBe(ids.length - 1);
  });
});

describe("lesson steps", () => {
  it("a school lesson stores id, title, subject and opens through /learning?lesson=", () => {
    const rec = { id: "maths-y3-l001", kind: "ks2" as const, subject: "Maths", title: "Counting in 10s", year: 3, number: 1 };
    const step = lessonStep(refFromRecord(rec), 25);
    expect(step.id).toBe("lesson:lesson:maths-y3-l001");
    expect(step.lesson).toEqual({ id: "maths-y3-l001", kind: "lesson", title: "Counting in 10s", subject: "Maths" });
    expect(step.minutes).toBe(25);
    expect(step.icon).toBe("extra-maths");
    expect(lessonHref(step.lesson!)).toBe("/learning?lesson=maths-y3-l001");
  });
  it("an everyday-skills lesson carries its tier into the link", () => {
    const rec = { id: "SEN-COM-001", kind: "sen" as const, subject: "Everyday skills", title: "Listening", year: null, number: 0, tiers: ["build", "apply"] };
    const ref = refFromRecord(rec);
    expect(ref.tier).toBe("build");
    expect(lessonHref(ref)).toBe("/learning?lesson=SEN-COM-001&tier=build");
  });
  it("every named subject has a look", () => {
    for (const s of SUBJECTS) expect(lessonStep({ id: "x", kind: "lesson", title: "t", subject: s.id }).icon).toBe(s.icon);
  });
});

describe("starters", () => {
  it("every starter step exists in the library and is unique", () => {
    for (const s of STARTERS) {
      const r = starterRoutine(s);
      expect(r.steps.length).toBeGreaterThan(5);
      expect(new Set(r.steps.map((x) => x.id)).size).toBe(r.steps.length);
      expect(r.startTime).toBeUndefined(); // starters never prefill times
      expect(r.steps.every((x) => !x.at)).toBe(true);
    }
    expect(STARTERS.map((s) => s.id)).toEqual(["school-day", "home-ed-day", "weekend-calm"]);
  });
});

describe("migrating the SEN Connect plan (senPlan) into the Studio week", () => {
  const plan: SenPlan = {
    slots: {
      mon: [
        { id: "a1", time: "09:00", minutes: 10, kind: "activity", activity: "hello" },
        { id: "a2", time: "09:15", minutes: 20, kind: "lesson", lessonId: "SEN-COM-001", tier: "build" },
        { id: "a3", time: "10:00", minutes: 20, kind: "lesson", lessonId: "", tier: "explore" },
        { id: "a4", time: "12:00", minutes: 45, kind: "activity", activity: "lunch" },
        { id: "a5", time: "13:00", minutes: 15, kind: "lesson", lessonId: "SEN-COM-001", tier: "apply" },
      ],
      thu: [{ id: "b1", time: "09:30", minutes: 5, kind: "activity", activity: "break" }],
    },
  };
  it("detects a plan with slots", () => {
    expect(hasSenPlan(plan)).toBe(true);
    expect(hasSenPlan({ slots: { mon: [] } })).toBe(false);
    expect(hasSenPlan(null)).toBe(false);
  });
  it("keeps every slot with its time, minutes, lesson and tier", () => {
    const week = weekFromSenPlan(plan, [{ id: "SEN-COM-001", kind: "sen", subject: "Everyday skills", title: "Listening", year: null, number: 0 }]);
    expect(Object.keys(week).sort()).toEqual(["mon", "thu"]);
    const mon = week.mon!;
    expect(mon.steps).toHaveLength(5);
    expect(mon.startTime).toBe("09:00");
    expect(mon.steps.map((s) => s.at)).toEqual(["09:00", "09:15", "10:00", "12:00", "13:00"]);
    expect(mon.steps.map((s) => s.minutes)).toEqual([10, 20, 20, 45, 15]);
    expect(mon.steps[1].lesson).toMatchObject({ id: "SEN-COM-001", kind: "sen", tier: "build", title: "Listening" });
    expect(mon.steps[4].lesson?.tier).toBe("apply");
    expect(new Set(mon.steps.map((s) => s.id)).size).toBe(5); // the same lesson twice gets distinct step ids
    expect(mon.steps[2].label).toBe("Learning time");
    expect(week.thu!.steps[0].label).toBe("Break");
  });
  it("every activity maps to a real library step", () => {
    const acts = ["hello", "break", "snack", "lunch", "sensory", "outside", "move", "quiet", "story", "play", "wash", "home"];
    const week = weekFromSenPlan({ slots: { mon: acts.map((a, i) => ({ id: `x${i}`, time: "09:00", minutes: 10, kind: "activity" as const, activity: a })) } });
    expect(week.mon!.steps).toHaveLength(12);
  });
});

describe("storage keeps the week", () => {
  it("round-trips week, weekDay, weekSetup, lesson, at and startTime", () => {
    const r = morning();
    const lesson = lessonStep({ id: "maths-y3-l001", kind: "lesson", title: "Counting", subject: "Maths" });
    const day = { ...r, startTime: "08:45", steps: [{ ...r.steps[0], at: "08:50" }, lesson] };
    const ws = { ...defaultWorkspace(r), week: { mon: day }, weekDay: "mon" as const, weekSetup: true };
    const parsed = parseState(JSON.stringify({ version: 1, routine: day, lastMode: "parent", theme: "default", collection: ws }));
    const out = parsed!.collection!;
    expect(out.weekDay).toBe("mon");
    expect(out.weekSetup).toBe(true);
    expect(out.week!.mon!.startTime).toBe("08:45");
    expect(out.week!.mon!.steps[0].at).toBe("08:50");
    expect(out.week!.mon!.steps[1].lesson?.id).toBe("maths-y3-l001");
  });
  it("keeps the first-run marker (weekSetup false) and drops a bad weekDay", () => {
    const r = morning();
    const ws = { ...defaultWorkspace(r), weekSetup: false, weekDay: "mon" as const };
    const out = parseState(JSON.stringify({ version: 1, routine: r, lastMode: "parent", theme: "default", collection: ws }))!.collection!;
    expect(out.weekSetup).toBe(false);
    expect(out.weekDay).toBeUndefined();
    expect(out.week).toBeUndefined();
  });
  it("rejects malformed times and lesson refs", () => {
    const r = morning();
    const bad = { ...r, startTime: "25:99", steps: [{ ...r.steps[0], at: "9am", lesson: { id: 1 } }] };
    const out = parseState(JSON.stringify({ version: 1, routine: bad, lastMode: "parent", theme: "default" }))!.routine;
    expect(out.startTime).toBeUndefined();
    expect(out.steps[0].at).toBeUndefined();
    expect(out.steps[0].lesson).toBeUndefined();
  });
});