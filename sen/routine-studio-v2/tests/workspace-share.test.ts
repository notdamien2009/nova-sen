import { describe, it, expect } from "vitest";
import {
  createRoutineFromTemplate,
  routineShortName,
  STEP_LIBRARY,
  POPULAR_IDS,
  CATEGORIES,
} from "../lib/data";
import {
  switchTemplate,
  defaultWorkspace,
  isUntouched,
} from "../lib/workspace";
import { encodeRoutine, decodeRoutine } from "../lib/share";
import { parseState } from "../lib/storage";
import { ICONS } from "../lib/icons";
import { addStep } from "../lib/routine";

describe("template switching", () => {
  it("switches the current routine instead of adding a new saved routine", () => {
    const morning = createRoutineFromTemplate("morning");
    let ws = defaultWorkspace(morning);
    let cur = morning;
    for (const id of [
      "bedtime",
      "morning",
      "after-school",
      "leaving",
    ] as const) {
      const res = switchTemplate(ws, cur, id);
      ws = res.workspace;
      cur = res.routine;
      expect(ws.routines).toHaveLength(1);
      expect(ws.routines[0].routine.templateId).toBe(id);
      expect(ws.active).toBe("initial");
    }
    expect(cur.templateId).toBe("leaving");
  });

  it("knows when a routine has been edited", () => {
    const m = createRoutineFromTemplate("morning");
    expect(isUntouched(m)).toBe(true);
    expect(
      isUntouched(
        addStep(
          m,
          STEP_LIBRARY.find((c) => c.id === "snack")!,
        ),
      ),
    ).toBe(false);
    expect(isUntouched({ ...m, title: "Sam's morning" })).toBe(false);
  });
});

describe("finished wording", () => {
  it("uses the short name for untouched template titles", () => {
    expect(routineShortName(createRoutineFromTemplate("morning"))).toBe(
      "Morning",
    );
    expect(routineShortName(createRoutineFromTemplate("bedtime"))).toBe(
      "Bedtime",
    );
    expect(
      routineShortName({
        ...createRoutineFromTemplate("morning"),
        title: "School day",
      }),
    ).toBe("School day");
  });
});

describe("share links", () => {
  it("round-trips the routine type, steps and pictures", () => {
    const bed = createRoutineFromTemplate("bedtime");
    const back = decodeRoutine(encodeRoutine(bed))!;
    expect(back.templateId).toBe("bedtime");
    expect(back.title).toBe("Bedtime routine");
    expect(back.steps.map((s) => s.id)).toEqual(bed.steps.map((s) => s.id));
    expect(back.steps.map((s) => s.icon)).toEqual(bed.steps.map((s) => s.icon));
  });

  it("keeps custom routines custom", () => {
    const r = {
      templateId: "custom" as const,
      title: "Swimming",
      steps: [],
      updatedAt: "",
    };
    expect(decodeRoutine(encodeRoutine(r))!.templateId).toBe("custom");
  });

  it("still opens old v1 links", () => {
    const v1 =
      "#r=" +
      encodeURIComponent(
        JSON.stringify({
          v: 1,
          title: "Old",
          steps: [
            { id: "teeth", label: "Brush teeth", emoji: "🪥", minutes: 3 },
          ],
        }),
      );
    const r = decodeRoutine(v1)!;
    expect(r.steps[0].icon).toBe("teeth");
    expect(r.templateId).toBe("morning");
  });

  it("rejects broken links", () => {
    expect(decodeRoutine("#r=%7Bnope")).toBeNull();
    expect(decodeRoutine("#x=1")).toBeNull();
  });
});

describe("saved data from version 0.1", () => {
  it("migrates emoji cards to pictures", () => {
    const old = {
      version: 1,
      lastMode: "parent",
      theme: "default",
      routine: {
        templateId: "morning",
        title: "Morning routine",
        updatedAt: "x",
        steps: [
          { id: "wake", label: "Wake up", emoji: "🌅", minutes: 5 },
          { id: "abc", label: "Mine", emoji: "⭐", minutes: 5 },
        ],
      },
    };
    const s = parseState(JSON.stringify(old))!;
    expect(s.routine.steps[0].icon).toBe("wake");
    expect(s.routine.steps[1].icon).toBe("star");
  });
});

describe("picture set", () => {
  it("has a picture for every library card, all distinct", () => {
    for (const c of STEP_LIBRARY) expect(ICONS[c.icon], c.id).toBeTruthy();
    const markups = STEP_LIBRARY.map((c) => ICONS[c.icon]);
    expect(new Set(markups).size).toBe(markups.length);
  });
  it("has 12 popular cards and every card in a known category", () => {
    expect(POPULAR_IDS).toHaveLength(12);
    const cats = new Set(CATEGORIES.map((c) => c.id));
    for (const c of STEP_LIBRARY)
      expect(cats.has(c.category!), c.id).toBe(true);
  });
});
