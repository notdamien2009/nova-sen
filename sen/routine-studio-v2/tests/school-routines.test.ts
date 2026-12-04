import { describe, expect, it } from "vitest";
import {
  createRoutineFromTemplate, iconFor, libraryCards, SCHOOL_POPULAR_IDS,
  STEP_LIBRARY, TEMPLATES, TEMPLATE_ICONS,
} from "../lib/data";
import { ICONS } from "../lib/icons";
import { parseState } from "../lib/storage";
import { defaultWorkspace, isUntouched } from "../lib/workspace";

describe("Home and School routine libraries", () => {
  it("keeps home-only pictures out of School browsing", () => {
    const home = libraryCards("home").map((card) => card.id);
    const school = libraryCards("school").map((card) => card.id);
    for (const id of ["breakfast", "bath", "sleep"]) {
      expect(home).toContain(id);
      expect(school).not.toContain(id);
    }
    for (const id of SCHOOL_POPULAR_IDS) {
      expect(school).toContain(id);
      expect(home).not.toContain(id);
    }
    expect(school).toContain("extra-wash-hands");
  });

  it("makes each school template from available illustrated steps", () => {
    const school = TEMPLATES.filter((item) => item.library === "school");
    expect(school).toHaveLength(8);
    for (const template of school) {
      const routine = createRoutineFromTemplate(template.id);
      expect(ICONS[TEMPLATE_ICONS[template.id]]).toBeTruthy();
      expect(isUntouched(routine)).toBe(true);
      expect(routine.steps).toHaveLength(4);
      for (const step of routine.steps) {
        expect(libraryCards("school").some((card) => card.id === step.id)).toBe(true);
        expect(iconFor(step)).not.toBe("star");
      }
    }
  });

  it("creates a reusable lesson start and a distinct PE transition", () => {
    expect(createRoutineFromTemplate("school-any-lesson").steps.map((s) => s.label))
      .toEqual(["Find my seat", "Get what I need", "Check what’s next", "Start work"]);
    const pe = createRoutineFromTemplate("school-pe");
    expect(pe.steps.map((s) => s.label))
      .toEqual(["Get my PE kit", "Change if I need to", "Go to the PE space", "Meet my group"]);
    expect(pe.steps[1].minutes).toBe(0);
    for (const id of ["extra-english", "extra-reading", "extra-science", "extra-art", "extra-music"]) {
      expect(libraryCards("school").some((card) => card.id === id)).toBe(true);
    }
  });

  it("keeps Home and School routines side by side when saved and reloaded", () => {
    const home = createRoutineFromTemplate("bedtime");
    const routine = createRoutineFromTemplate("school-home-time");
    const collection = defaultWorkspace(home);
    collection.routines.push({ id: "home-time", profile: "Family", routine });
    collection.active = "home-time";
    const saved = parseState(JSON.stringify({ version: 1, lastMode: "parent", routine, collection }));
    expect(saved?.routine.templateId).toBe("school-home-time");
    expect(saved?.collection?.routines.map((item) => item.routine.templateId))
      .toEqual(["bedtime", "school-home-time"]);
    expect(routine.steps.at(-1)?.label).toBe("Meet my grown-up");
    expect(STEP_LIBRARY.find((card) => card.id === "school-see-mum")?.label).toBe("See Mum");
  });
});
