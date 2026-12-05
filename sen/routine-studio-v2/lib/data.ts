import type { StepCard, TemplateDef, TemplateId, Routine, RoutineLibrary } from "./types";
import { ICONS } from "./icons";

export const CATEGORIES: { id: string; label: string }[] = [
  { id: "morning", label: "Morning" },
  { id: "care", label: "Washing & dressing" },
  { id: "food", label: "Food & drink" },
  { id: "learning", label: "Learning" },
  { id: "play", label: "Play & move" },
  { id: "calm", label: "Quiet & calm" },
  { id: "home", label: "Jobs at home" },
  { id: "out", label: "Going out" },
  { id: "bedtime", label: "Bedtime" },
  { id: "changes", label: "Changes" },
  { id: "grownup", label: "Grown-up tasks" },
  { id: "school-arrival", label: "Arrival & classroom" },
  { id: "school-learning", label: "Getting ready to learn" },
  { id: "school-lunch", label: "Lunch & breaks" },
  { id: "school-pe", label: "PE & movement" },
  { id: "school-travel", label: "Moving rooms & going home" },
];

// [id, label, minutes, category]
const RAW: [string, string, number, string, string?][] = [
  ["wake", "Wake up", 5, "morning"],
  ["toilet", "Toilet", 3, "care"],
  ["dress", "Get dressed", 8, "care"],
  ["breakfast", "Breakfast", 15, "food"],
  ["teeth", "Brush teeth", 3, "care"],
  ["shoes", "Shoes and coat", 4, "out"],
  ["leave", "Leave the house", 2, "out"],
  ["bag", "Hang up bag", 2, "home"],
  ["snack", "Snack", 10, "food"],
  ["rest", "Quiet rest", 15, "calm"],
  ["homework", "Homework or quiet work", 20, "learning"],
  ["play", "Play", 20, "play"],
  ["tidy", "Tidy up", 8, "home"],
  ["dinner", "Dinner", 20, "food"],
  ["bath", "Bath or wash", 15, "care"],
  ["pjs", "Pyjamas", 5, "bedtime"],
  ["story", "Story", 10, "bedtime"],
  ["lights", "Lights down", 2, "bedtime"],
  ["sleep", "Sleep", 0, "bedtime"],
  ["coat", "Put on coat", 3, "out"],
  ["bag-out", "Grab bag", 2, "morning"],
  ["water", "Drink of water", 2, "morning"],
  ["hug", "Cuddle", 3, "calm"],
  ["extra-wash-hands", "Wash hands", 2, "care"],
  ["extra-brush-hair", "Brush hair", 3, "care"],
  ["extra-shower", "Shower", 10, "care"],
  ["extra-wash-face", "Wash face", 2, "care"],
  ["extra-use-deodorant", "Use deodorant", 1, "care"],
  ["extra-put-on-glasses", "Put on glasses", 1, "care"],
  ["extra-comb-hair", "Comb hair", 2, "care"],
  ["extra-trim-nails", "Trim nails", 5, "care"],
  ["extra-maths", "Maths", 20, "learning"],
  ["extra-english", "English", 20, "learning"],
  ["extra-science", "Science", 20, "learning"],
  ["extra-reading", "Reading", 15, "learning"],
  ["extra-writing", "Writing", 15, "learning"],
  ["extra-online-lesson", "Online lesson", 20, "learning"],
  ["extra-art", "Art", 20, "learning"],
  ["extra-music", "Music", 15, "learning"],
  ["extra-project-work", "Project work", 20, "learning"],
  ["extra-learning-break", "Learning break", 5, "learning"],
  ["extra-library-visit", "Library visit", 20, "learning"],
  ["extra-revision", "Revision", 20, "learning"],
  ["extra-make-bed", "Make bed", 3, "morning"],
  ["extra-feed-pets", "Feed pets", 3, "home"],
  ["extra-walk-dog", "Walk dog", 20, "home"],
  ["extra-wash-dishes", "Wash dishes", 10, "home"],
  ["extra-laundry", "Laundry", 10, "home"],
  ["extra-fold-clothes", "Fold clothes", 8, "home"],
  ["extra-vacuum", "Vacuum", 10, "home"],
  ["extra-set-table", "Set table", 3, "home"],
  ["extra-clear-table", "Clear table", 3, "home"],
  ["extra-water-plants", "Water plants", 3, "home"],
  ["extra-take-bins-out", "Take bins out", 3, "home"],
  ["extra-clean-room", "Clean room", 15, "home"],
  ["extra-lunch", "Lunch", 20, "food"],
  ["extra-prepare-lunch", "Prepare lunch", 10, "food"],
  ["extra-cook-a-meal", "Cook a meal", 20, "food"],
  ["extra-choose-a-snack", "Choose a snack", 2, "food"],
  ["extra-make-a-sandwich", "Make a sandwich", 5, "food"],
  ["extra-eat-fruit", "Eat fruit", 5, "food"],
  ["extra-pack-lunch", "Pack lunch", 5, "morning"],
  ["extra-make-tea", "Make tea", 5, "food"],
  ["extra-car-journey", "Car journey", 20, "out"],
  ["extra-bus-ride", "Bus ride", 20, "out"],
  ["extra-train-ride", "Train ride", 20, "out"],
  ["extra-shopping", "Shopping", 20, "out"],
  ["extra-doctor-appointment", "Doctor appointment", 20, "out"],
  ["extra-dentist-appointment", "Dentist appointment", 20, "out"],
  ["extra-visit-family", "Visit family", 20, "out"],
  ["extra-meet-friends", "Meet friends", 20, "out"],
  ["extra-wait", "Wait", 5, "out"],
  ["extra-cross-the-road", "Cross the road", 1, "out"],
  ["extra-go-to-school", "Go to school", 15, "out"],
  ["extra-return-home", "Return home", 15, "out"],
  ["extra-walk", "Walk", 15, "play"],
  ["extra-run", "Run", 10, "play"],
  ["extra-cycle", "Cycle", 20, "play"],
  ["extra-swim", "Swim", 20, "play"],
  ["extra-dance", "Dance", 10, "play"],
  ["extra-stretch", "Stretch", 5, "play"],
  ["extra-football", "Football", 20, "play"],
  ["extra-play-outside", "Play outside", 20, "play"],
  ["extra-take-a-break", "Take a break", 5, "calm"],
  ["extra-listen-to-music", "Listen to music", 10, "calm"],
  ["extra-draw", "Draw", 15, "calm"],
  ["extra-read-a-book", "Read a book", 15, "calm"],
  ["extra-sit-quietly", "Sit quietly", 5, "calm"],
  ["extra-use-headphones", "Use headphones", 5, "calm"],
  ["extra-ask-for-help", "Ask for help", 1, "calm"],
  ["extra-choose-an-activity", "Choose an activity", 2, "calm"],
  ["extra-start-work", "Start work", 5, "grownup"],
  ["extra-check-emails", "Check emails", 10, "grownup"],
  ["extra-meeting", "Meeting", 20, "grownup"],
  ["extra-take-notes", "Take notes", 5, "grownup"],
  ["extra-finish-work", "Finish work", 2, "grownup"],
  ["extra-plan-tomorrow", "Plan tomorrow", 5, "grownup"],
  ["extra-pay-bills", "Pay bills", 10, "grownup"],
  ["extra-check-calendar", "Check calendar", 2, "grownup"],
  ["extra-change-of-plan", "Change of plan", 1, "changes"],
  ["extra-something-different", "Something different", 1, "changes"],
  ["extra-activity-cancelled", "Activity cancelled", 1, "changes"],
  ["extra-choose-an-alternative", "Choose an alternative", 2, "changes"],
  ["extra-free-time", "Free time", 20, "changes"],
  ["extra-put-toys-away", "Put toys away", 5, "bedtime"],
  ["extra-close-curtains", "Close curtains", 1, "bedtime"],
  ["extra-choose-a-story", "Choose a story", 2, "bedtime"],
  ["extra-set-alarm", "Set alarm", 1, "bedtime"],
  ["extra-say-goodnight", "Say goodnight", 2, "bedtime"],
  ["extra-put-clothes-away", "Put clothes away", 5, "bedtime"],
  ["school-meet-staff", "Say hello to staff", 1, "school-arrival"],
  ["school-hang-coat", "Hang up my coat", 1, "school-arrival"],
  ["school-put-bag-away", "Put my bag away", 1, "school-arrival"],
  ["school-check-timetable", "Check my visual timetable", 1, "school-arrival"],
  ["school-find-seat", "Find my seat", 1, "school-learning"],
  ["school-get-maths-book", "Get my maths book", 1, "school-learning"],
  ["school-get-pencil", "Get a pencil", 1, "school-learning"],
  ["school-look-board", "Look at the board", 1, "school-learning"],
  ["school-put-work-away", "Put my work away", 1, "school-learning"],
  ["school-get-equipment", "Get what I need", 1, "school-learning"],
  ["school-get-pe-kit", "Get my PE kit", 1, "school-pe"],
  ["school-change-for-pe", "Change if I need to", 0, "school-pe"],
  ["school-go-pe-space", "Go to the PE space", 2, "school-pe"],
  ["school-meet-group", "Meet my group", 1, "school-pe"],
  ["school-get-lunch", "Collect my lunch", 1, "school-lunch"],
  ["school-eat-lunch", "Eat lunch", 20, "school-lunch"],
  ["school-clear-lunch", "Put my lunch away", 1, "school-lunch"],
  ["school-go-quiet", "Go to my quiet space", 1, "school-lunch"],
  ["school-ready-return", "Check what’s next", 1, "school-lunch"],
  ["school-wait-together", "Wait with my group", 1, "school-travel"],
  ["school-walk-with-staff", "Move with staff", 2, "school-travel"],
  ["school-new-room", "Go into the next room", 1, "school-travel"],
  ["school-pack-bag", "Pack my bag", 2, "school-travel"],
  ["school-pickup", "Go to the pickup point", 2, "school-travel"],
  ["school-see-mum", "See Mum", 0, "school-travel"],
  ["school-meet-grownup", "Meet my grown-up", 0, "school-travel"],
  ["school-get-bus", "Get on the school bus", 0, "school-travel"],
];

export const STEP_LIBRARY: StepCard[] = RAW.map(
  ([id, label, minutes, category, icon]) => ({
    id,
    label,
    icon: icon ?? id,
    minutes,
    category,
  }),
);

/** The cards most families reach for first. */
export const POPULAR_IDS = [
  "wake",
  "toilet",
  "dress",
  "breakfast",
  "teeth",
  "shoes",
  "snack",
  "homework",
  "play",
  "bath",
  "story",
  "sleep",
];

export const TEMPLATES: TemplateDef[] = [
  {
    id: "morning",
    library: "home",
    title: "Morning routine",
    shortTitle: "Morning",
    stepIds: [
      "wake",
      "toilet",
      "dress",
      "breakfast",
      "teeth",
      "shoes",
      "leave",
    ],
  },
  {
    id: "after-school",
    library: "home",
    title: "After school",
    shortTitle: "After school",
    stepIds: ["bag", "snack", "rest", "homework", "play", "tidy", "dinner"],
  },
  {
    id: "bedtime",
    library: "home",
    title: "Bedtime routine",
    shortTitle: "Bedtime",
    stepIds: ["bath", "pjs", "teeth", "story", "lights", "sleep"],
  },
  {
    id: "leaving",
    library: "home",
    title: "Leaving the house",
    shortTitle: "Leaving",
    stepIds: ["toilet", "shoes", "coat", "bag-out", "leave"],
  },
  {
    id: "school-arrival",
    library: "school",
    title: "Arrive at school",
    shortTitle: "Arrive at school",
    stepIds: ["school-meet-staff", "school-hang-coat", "school-put-bag-away", "school-check-timetable"],
  },
  {
    id: "school-any-lesson",
    library: "school",
    title: "Get ready for any lesson",
    shortTitle: "Any lesson",
    stepIds: ["school-find-seat", "school-get-equipment", "school-ready-return", "extra-start-work"],
  },
  {
    id: "school-maths",
    library: "school",
    title: "Get ready for maths",
    shortTitle: "Get ready for maths",
    stepIds: ["school-find-seat", "school-get-maths-book", "school-get-pencil", "school-look-board"],
  },
  {
    id: "school-pe",
    library: "school",
    title: "Get ready for PE",
    shortTitle: "Get ready for PE",
    stepIds: ["school-get-pe-kit", "school-change-for-pe", "school-go-pe-space", "school-meet-group"],
  },
  {
    id: "school-lunch",
    library: "school",
    title: "Get ready for lunch",
    shortTitle: "Get ready for lunch",
    stepIds: ["extra-wash-hands", "school-get-lunch", "school-eat-lunch", "school-clear-lunch"],
  },
  {
    id: "school-room-change",
    library: "school",
    title: "Move to another room",
    shortTitle: "Move rooms",
    stepIds: ["school-put-work-away", "school-wait-together", "school-walk-with-staff", "school-new-room"],
  },
  {
    id: "school-break",
    library: "school",
    title: "Take a quiet break",
    shortTitle: "Quiet break",
    stepIds: ["school-go-quiet", "extra-choose-an-activity", "extra-take-a-break", "school-ready-return"],
  },
  {
    id: "school-home-time",
    library: "school",
    title: "Get ready to go home",
    shortTitle: "Get ready to go home",
    stepIds: ["school-pack-bag", "coat", "school-pickup", "school-meet-grownup"],
  },
];

/** Icon shown on each template tile. */
export const TEMPLATE_ICONS: Record<string, string> = {
  morning: "wake",
  "after-school": "bag",
  bedtime: "sleep",
  leaving: "leave",
  "school-arrival": "extra-go-to-school",
  "school-any-lesson": "school-get-equipment",
  "school-maths": "extra-maths",
  "school-pe": "school-get-pe-kit",
  "school-lunch": "extra-lunch",
  "school-room-change": "leave",
  "school-break": "rest",
  "school-home-time": "home",
  custom: "star",
};

export const TEMPLATE_IDS: readonly TemplateId[] = [...TEMPLATES.map((t) => t.id), "custom"];

export function templateLibrary(id: TemplateId): RoutineLibrary | undefined {
  return TEMPLATES.find((t) => t.id === id)?.library;
}

export const SCHOOL_POPULAR_IDS = [
  "school-check-timetable", "school-find-seat", "school-get-maths-book",
  "school-get-pencil", "school-look-board", "school-get-equipment", "school-get-lunch",
  "school-pack-bag", "school-see-mum", "school-meet-grownup", "school-get-bus",
];

const SHARED_SCHOOL_CARDS = new Set([
  "toilet", "coat", "water", "snack", "extra-wash-hands", "extra-put-on-glasses",
  "extra-wait", "extra-ask-for-help", "extra-change-of-plan", "extra-start-work",
]);

export function libraryCards(library: RoutineLibrary): StepCard[] {
  return STEP_LIBRARY.filter((card) => {
    const school = card.category?.startsWith("school-");
    return library === "home"
      ? !school
      : school || SHARED_SCHOOL_CARDS.has(card.id) ||
        ["learning", "play", "calm", "changes"].includes(card.category ?? "");
  });
}

export const isTemplateId = (x: unknown): x is TemplateId =>
  typeof x === "string" && (TEMPLATE_IDS as readonly string[]).includes(x);

export const DEFAULT_TEMPLATE_ID: TemplateId = "morning";

export function getStepById(id: string): StepCard {
  const card = STEP_LIBRARY.find((x) => x.id === id);
  if (!card) throw new Error("Unknown step");
  return card;
}

export function createRoutineFromTemplate(id: TemplateId): Routine {
  const t = TEMPLATES.find((x) => x.id === id);
  if (!t) throw new Error("Unknown template");
  return {
    templateId: id,
    title: t.title,
    steps: t.stepIds.map((s) => ({ ...getStepById(s) })),
    updatedAt: new Date().toISOString(),
  };
}

export function createBlankRoutine(): Routine {
  return {
    templateId: "custom",
    title: "My routine",
    steps: [],
    updatedAt: new Date().toISOString(),
  };
}

/** Short name used in “Morning is finished.” */
export function routineShortName(r: Routine): string {
  const t = TEMPLATES.find((x) => x.id === r.templateId);
  if (t && r.title.trim() === t.title) return t.shortTitle;
  return r.title.trim() || "Your routine";
}

/** Works out a picture for any card, including older saved cards. */
export function iconFor(card: {
  id: string;
  icon?: string;
  category?: string;
}): string {
  if (card.icon && ICONS[card.icon]) return card.icon;
  if (ICONS[card.id]) return card.id;
  return "star";
}

export function categoryFor(card: { id: string; category?: string }): string {
  const lib = STEP_LIBRARY.find((x) => x.id === card.id);
  if (lib?.category) return lib.category;
  if (card.category && CATEGORIES.some((c) => c.id === card.category))
    return card.category;
  return "mine";
}
