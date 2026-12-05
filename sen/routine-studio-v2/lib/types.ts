export type RoutineLibrary = "home" | "school";

export type TemplateId =
  | "morning"
  | "after-school"
  | "bedtime"
  | "leaving"
  | "school-arrival"
  | "school-any-lesson"
  | "school-maths"
  | "school-pe"
  | "school-lunch"
  | "school-room-change"
  | "school-break"
  | "school-home-time"
  | "custom";

export type ViewMode = "parent" | "child" | "first-then";

/** A real lesson used as a timetable step. */
export type LessonRef = {
  id: string;
  /** "lesson" = main catalogue lesson, "sen" = SEN topic. */
  kind: "lesson" | "sen";
  title: string;
  subject: string;
  tier?: string;
};

export type PackId = "maths" | "english" | "science" | "geography" | "history" | "sen" | "fun" | "times-tables" | "spelling";
export type PackRef = { id: PackId; label: string };

export type DayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

export type StepCard = {
  id: string;
  label: string;
  /** Key into ICONS. */
  icon: string;
  minutes: number;
  photoDataUrl?: string;
  category?: string;
  /** Set when this step is a lesson (id, title, subject). */
  lesson?: LessonRef;
  /** Set when this step is a whole pack: each day it opens the NEXT unfinished lesson of that pack. */
  pack?: PackRef;
  /** Optional start time "HH:MM", set by the parent. Blank by default. Times are never worked out from timers. */
  at?: string;
  /** Set when this step came from a ready-made routine dropped into a slot (all steps of one drop share the group). */
  group?: { id: string; title: string };
  /** Derived stamps (written by lib/grid.ts flatten): the slot this step sits in, and that slot's time on its first step. */
  /** Arcade games a parent offered for a "Choose a game" step (kept from the old Parent Hub planner). */
  arcadeGames?: string[];
  blockId?: string;
  block?: string;
  blockAt?: string;
  /** Legacy field from version 0.1 — no longer displayed. */
  emoji?: string;
};

export type TemplateDef = {
  id: Exclude<TemplateId, "custom">;
  title: string;
  shortTitle: string;
  library: RoutineLibrary;
  stepIds: string[];
};

export type Routine = {
  templateId: TemplateId;
  title: string;
  steps: StepCard[];
  updatedAt: string;
  /** Optional "HH:MM" for the day. Display only: it never moves step times. */
  startTime?: string;
  /** The day as slots (one per row of the week grid). `steps` is the flat list derived from these. */
  blocks?: Block[];
};

/** One row of the week grid, shared by all seven days. */
export type Slot = { id: string; title: string; part: string; time?: string };
/** One day's cell for a slot. */
export type Block = { id: string; title: string; start?: string; steps: StepCard[] };
/** A routine the parent built with "Create your own". */
export type MyRoutine = { id: string; title: string; library: RoutineLibrary; icon: string; steps: StepCard[]; shared?: boolean };

export type Theme = "default" | "dark" | "high-contrast" | "low-sensory";

export type StoredState = {
  version: 1;
  routine: Routine;
  lastMode: ViewMode;
  theme?: Theme;
  collection?: Workspace;
};

export type NowNextThenSlots = {
  now: StepCard | null;
  next: StepCard | null;
  then: StepCard | null;
};

export type FirstThenPair = {
  first: StepCard;
  then: StepCard;
};

export type SavedRoutine = { id: string; profile: string; routine: Routine };

export type Workspace = {
  active: string;
  profiles: string[];
  routines: SavedRoutine[];
  custom: StepCard[];
  pair?: [string, string];
  readAloud?: boolean;
  large?: boolean;
  pictureOnly?: boolean;
  wordsOnly?: boolean;
  stories?: { title: string; text: string }[];
  about?: string;
  /** Per-weekday routines (each learner has their own, because this whole workspace is per learner). */
  week?: Partial<Record<DayKey, Routine>>;
  /** The weekday being built in the Build tab. When set, edits go to week[weekDay]. */
  weekDay?: DayKey;
  /** True once the parent or teacher has finished (or skipped) the "Set up your week" flow. */
  weekSetup?: boolean;
  /** Lessons added from Parent Hub before this learner opened the Studio. Applied once on first open. */
  pendingAdds?: { day: DayKey; step: StepCard }[];
  /** The rows of the week grid (Morning, Lesson 1, Break ...). Shared by every day of this learner. */
  slots?: Slot[];
  /** Parts of the day the parent has folded in the grid. */
  folded?: string[];
  /** Denser, smaller tiles in the grid. */
  dense?: boolean;
  /** Routines this learner built with "Create your own". */
  mine?: MyRoutine[];
  /** Set once the old Parent Hub "Plan familiar transitions" schedules have been copied into the grid. */
  plannerMigrated?: boolean;
};
