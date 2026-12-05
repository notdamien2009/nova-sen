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

export type StepCard = {
  id: string;
  label: string;
  /** Key into ICONS. */
  icon: string;
  minutes: number;
  photoDataUrl?: string;
  category?: string;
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
};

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
};
