import type { PackId, RoutineLibrary, StepCard } from "./types";
import { TEMPLATES, TEMPLATE_ICONS, getStepById } from "./data";
import { packStep } from "./week";

/**
 * Ready-made routines for the left palette. EXACTLY 10 suggested per tab (Home / School), then "+ Create your own",
 * then everything else under "More routines". Each is a list of existing picture steps (and, for one school card, the two auto-progress packs).
 */
export type Quick = { id: string; title: string; library: RoutineLibrary; icon: string; category: string; ids?: string[]; packs?: PackId[]; extra?: StepCard[] };
/** Two steps that only this routine uses. They reuse the existing "Wait" and phone pictures, so no new artwork. */
const SCREEN_STEPS: StepCard[] = [
  { id: "screen-five-more", label: "Five more minutes", icon: "extra-wait", minutes: 1, category: "changes" },
  { id: "screen-off", label: "Screens off", icon: "phone", minutes: 1, category: "changes" },
];
const tpl = (id: string) => TEMPLATES.find((t) => t.id === id)!.stepIds;

export const SUGGESTED: Record<RoutineLibrary, Quick[]> = {
  home: [
    { id: "morning", title: "Morning", library: "home", icon: "wake", category: "morning", ids: tpl("morning") },
    { id: "getting-dressed", title: "Getting dressed", library: "home", icon: "dress", category: "care", ids: ["toilet", "dress", "extra-brush-hair", "extra-wash-face"] },
    { id: "breakfast", title: "Breakfast", library: "home", icon: "breakfast", category: "food", ids: ["extra-wash-hands", "extra-set-table", "breakfast", "extra-clear-table"] },
    { id: "brush-teeth", title: "Brush teeth", library: "home", icon: "teeth", category: "care", ids: ["teeth", "extra-wash-face"] },
    { id: "leaving-school", title: "Leaving for school", library: "home", icon: "leave", category: "out", ids: ["toilet", "shoes", "bag-out", "extra-go-to-school"] },
    { id: "after-school", title: "After school", library: "home", icon: "bag", category: "home", ids: tpl("after-school") },
    { id: "homework-quiet", title: "Homework or quiet time", library: "home", icon: "homework", category: "learning", ids: ["homework", "extra-take-a-break", "extra-read-a-book"] },
    { id: "screen-ending", title: "Screen time ending", library: "home", icon: "phone", category: "changes", ids: ["extra-choose-an-activity"], extra: SCREEN_STEPS },
    { id: "bath-time", title: "Bath time", library: "home", icon: "bath", category: "care", ids: ["bath", "pjs", "extra-put-clothes-away"] },
    { id: "bedtime", title: "Bedtime", library: "home", icon: "sleep", category: "bedtime", ids: tpl("bedtime") },
  ],
  school: [
    { id: "school-arrival", title: "Arrive at school", library: "school", icon: "extra-go-to-school", category: "school-arrival", ids: tpl("school-arrival") },
    { id: "school-any-lesson", title: "Any lesson", library: "school", icon: "school-get-equipment", category: "school-learning", ids: tpl("school-any-lesson") },
    { id: "school-maths", title: "Get ready for maths", library: "school", icon: "extra-maths", category: "school-learning", ids: tpl("school-maths") },
    { id: "school-pe", title: "Get ready for PE", library: "school", icon: "school-get-pe-kit", category: "school-pe", ids: tpl("school-pe") },
    { id: "school-break-time", title: "Break time", library: "school", icon: "play", category: "school-lunch", ids: ["school-put-work-away", "extra-play-outside", "school-ready-return"] },
    { id: "school-lunch", title: "Get ready for lunch", library: "school", icon: "extra-lunch", category: "school-lunch", ids: tpl("school-lunch") },
    { id: "school-room-change", title: "Move rooms", library: "school", icon: "leave", category: "school-travel", ids: tpl("school-room-change") },
    { id: "school-break", title: "Quiet break", library: "school", icon: "rest", category: "calm", ids: tpl("school-break") },
    { id: "spelling-times-tables", title: "Spelling / Times Tables", library: "school", icon: "extra-english", category: "learning", packs: ["spelling", "times-tables"] },
    { id: "school-home-time", title: "Get ready to go home", library: "school", icon: "home", category: "school-travel", ids: tpl("school-home-time") },
  ],
};
export const MORE: Record<RoutineLibrary, Quick[]> = {
  home: [
    { id: "leaving", title: "Leaving the house", library: "home", icon: "leave", category: "out", ids: tpl("leaving") },
    { id: "dinner-time", title: "Dinner time", library: "home", icon: "dinner", category: "food", ids: ["extra-wash-hands", "extra-set-table", "dinner", "extra-clear-table"] },
    { id: "tidy-up", title: "Tidy up", library: "home", icon: "tidy", category: "home", ids: ["extra-put-toys-away", "tidy", "extra-clean-room"] },
    { id: "calm-down", title: "Calm down", library: "home", icon: "extra-sit-quietly", category: "calm", ids: ["extra-sit-quietly", "extra-use-headphones", "hug"] },
    { id: "doctor-dentist", title: "Doctor or dentist", library: "home", icon: "extra-doctor-appointment", category: "out", ids: ["shoes", "extra-car-journey", "extra-doctor-appointment", "extra-return-home"] },
    { id: "shopping", title: "Shopping", library: "home", icon: "extra-shopping", category: "out", ids: ["coat", "extra-car-journey", "extra-shopping", "extra-return-home"] },
    { id: "play-outside", title: "Play outside", library: "home", icon: "extra-play-outside", category: "play", ids: ["shoes", "extra-play-outside", "extra-wash-hands"] },
  ],
  school: [
    { id: "school-library", title: "Library visit", library: "school", icon: "extra-library-visit", category: "learning", ids: ["extra-library-visit", "extra-read-a-book"] },
    { id: "school-reading", title: "Reading time", library: "school", icon: "extra-reading", category: "learning", ids: ["school-find-seat", "extra-reading"] },
    { id: "school-choose", title: "Choose an activity", library: "school", icon: "extra-choose-an-activity", category: "calm", ids: ["extra-choose-an-activity", "extra-free-time"] },
  ],
};
export const quickSteps = (q: Quick): StepCard[] => [...(q.extra ?? []).map((c) => ({ ...c })), ...(q.ids ?? []).map((id) => ({ ...getStepById(id) })), ...(q.packs ?? []).map((p) => packStep(p))];
/** Which ready-made routine "Set up my week" drops into each default row. Lesson rows stay empty on purpose: lessons are suggested in order. */
export const SLOT_QUICK: Record<string, string> = {
  morning: "morning", leaving: "leaving-school", arrive: "school-arrival", break: "school-break-time", lunch: "school-lunch",
  "going-home": "school-home-time", "after-school": "after-school", dinner: "dinner-time", bedtime: "bedtime",
};
export const findQuick = (id: string): Quick | undefined => [...SUGGESTED.home, ...SUGGESTED.school, ...MORE.home, ...MORE.school].find((q) => q.id === id);
export function fillForSlot(slotId: string): { steps: StepCard[]; title: string } | null {
  const q = SLOT_QUICK[slotId] ? findQuick(SLOT_QUICK[slotId]) : undefined;
  return q ? { steps: quickSteps(q), title: q.title } : null;
}

/**
 * EVERY ready-made routine for one tab: the 10 suggested, the extras, then any routine in the Studio library (lib/data.ts TEMPLATES)
 * that is not already there (same steps or same name). Nothing is hard-coded here: add a template and it appears.
 */
export function allRoutines(library: RoutineLibrary): Quick[] {
  const out: Quick[] = [...SUGGESTED[library], ...MORE[library]];
  const seenIds = new Set(out.map((x) => (x.ids ?? []).join("|")).filter(Boolean));
  const seenTitles = new Set(out.map((x) => x.title.toLowerCase()));
  for (const t of TEMPLATES.filter((x) => x.library === library)) {
    const key = t.stepIds.join("|");
    if (seenIds.has(key) || seenTitles.has(t.title.toLowerCase()) || seenTitles.has(t.shortTitle.toLowerCase())) continue;
    seenIds.add(key);
    seenTitles.add(t.title.toLowerCase());
    out.push({ id: "tpl-" + t.id, title: t.title, library, icon: TEMPLATE_ICONS[t.id] ?? "star", category: "home", ids: t.stepIds });
  }
  return out;
}
