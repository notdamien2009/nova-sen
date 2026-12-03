export type TemplateId = "morning" | "after-school" | "bedtime" | "leaving";

export type ViewMode = "parent" | "child" | "first-then";

export type StepId =
  | "wake"
  | "toilet"
  | "dress"
  | "breakfast"
  | "teeth"
  | "shoes"
  | "leave"
  | "bag"
  | "snack"
  | "rest"
  | "homework"
  | "play"
  | "tidy"
  | "dinner"
  | "bath"
  | "pjs"
  | "story"
  | "lights"
  | "sleep"
  | "coat"
  | "bag-out"
  | "water"
  | "hug";

export type StepCard = {
  id: StepId | string;
  label: string;
  emoji: string;
  minutes: number;
  photoDataUrl?: string;
  category?: string;
};

export type TemplateDef = {
  id: TemplateId;
  title: string;
  shortTitle: string;
  stepIds: Array<StepId>;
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


export type SavedRoutine = {id:string; profile:string; routine:Routine};
export type Workspace = {active:string; profiles:string[]; routines:SavedRoutine[]; custom:StepCard[]; pair?:[string,string]; readAloud?:boolean; large?:boolean; pictureOnly?:boolean; stories?:{title:string; text:string}[]; about?:string};
