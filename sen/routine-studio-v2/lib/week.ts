import type { DayKey, LessonRef, PackId, Routine, StepCard, Workspace } from "./types";
import { getStepById } from "./data";

/**
 * Week planner helpers (pure, no browser APIs).
 *
 * STORAGE (per learner, because the whole Studio workspace is per learner):
 *   NovaAccount.key("routine-studio:v1:state") -> StoredState
 *   StoredState.collection.week      = { mon?: Routine, ..., sun?: Routine }   one routine per weekday
 *   StoredState.collection.weekDay   = the day being built in the Build tab
 *   StoredState.collection.weekSetup = true once "Set up your week" is finished or skipped
 *   Step times                       = only what the parent set (StepCard.at, or the slot time on the slot's first step); never added up from timers
 *   StepCard.lesson                  = { id, kind: "lesson" | "sen", title, subject, tier? } for lesson steps
 * Read-only helper for other pages: NovaAccount.routines.week("mon"|...|undefined=today)
 */
export const DAY_KEYS: DayKey[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
export const WEEKDAYS: DayKey[] = ["mon", "tue", "wed", "thu", "fri"];
export const WEEKEND: DayKey[] = ["sat", "sun"];
export const DAY_LABELS: Record<DayKey, { short: string; long: string }> = {
  mon: { short: "Mon", long: "Monday" },
  tue: { short: "Tue", long: "Tuesday" },
  wed: { short: "Wed", long: "Wednesday" },
  thu: { short: "Thu", long: "Thursday" },
  fri: { short: "Fri", long: "Friday" },
  sat: { short: "Sat", long: "Saturday" },
  sun: { short: "Sun", long: "Sunday" },
};
const JS_DAY: DayKey[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export const dayKeyOf = (d: Date = new Date()): DayKey => JS_DAY[d.getDay()];
export const yesterdayOf = (day: DayKey): DayKey =>
  DAY_KEYS[(DAY_KEYS.indexOf(day) + 6) % 7];

/** Times are only ever set by the parent (blank by default), so a re-order never changes them. Kept so older callers still work. */
export function reflow(r: Routine): Routine {
  return r;
}

/** Lessons added from Parent Hub before the Studio was opened (NovaAccount.routines.addToTimetable) land on their day. */
export function applyPending(
  week: Workspace["week"],
  pending: { day: DayKey; step: StepCard }[] | undefined,
): NonNullable<Workspace["week"]> {
  const next = { ...(week ?? {}) };
  for (const { day, step } of pending ?? []) {
    const r = next[day] ?? blankDay(day);
    if (r.steps.some((s) => s.id === step.id)) continue;
    next[day] = { ...r, steps: [...r.steps, step], updatedAt: new Date().toISOString() };
  }
  return next;
}

export function cloneRoutine(r: Routine): Routine {
  return JSON.parse(JSON.stringify({ ...r, updatedAt: new Date().toISOString() })) as Routine;
}

export function blankDay(day: DayKey): Routine {
  return { templateId: "custom", title: `${DAY_LABELS[day].long}`, steps: [], updatedAt: new Date().toISOString() };
}

/** Put a copy of a routine on each of the given days. Other days are untouched. */
export function fillDays(week: Workspace["week"], routine: Routine, days: DayKey[]): NonNullable<Workspace["week"]> {
  const next = { ...(week ?? {}) };
  for (const d of days) next[d] = cloneRoutine(routine);
  return next;
}

/** One-off migration: the single routine a family already had fills every day. */
export const weekFromRoutine = (routine: Routine) => fillDays({}, routine, DAY_KEYS);

export function copyDay(week: Workspace["week"], from: DayKey, to: DayKey[]) {
  const source = week?.[from];
  if (!source) return { ...(week ?? {}) };
  return fillDays(week, source, to.filter((d) => d !== from));
}

export function clearDay(week: Workspace["week"], day: DayKey) {
  return { ...(week ?? {}), [day]: blankDay(day) };
}

/** Days (other than `from`) that already have steps, so we can warn before replacing them. */
export function daysWithSteps(week: Workspace["week"], days: DayKey[], from: DayKey): DayKey[] {
  return days.filter((d) => d !== from && (week?.[d]?.steps.length ?? 0) > 0);
}

export function summary(r: Routine | undefined) {
  const steps = r?.steps ?? [];
  return {
    count: steps.length,
    minutes: steps.reduce((n, s) => n + s.minutes, 0),
    first: steps.slice(0, 3),
    lessons: steps.filter((s) => s.lesson).length,
  };
}

export const pad = (n: number) => String(n).padStart(2, "0");
export function addMinutes(time: string, mins: number): string {
  const [h, m] = time.split(":").map(Number);
  const t = (((h * 60 + m + mins) % 1440) + 1440) % 1440;
  return `${pad(Math.floor(t / 60))}:${pad(t % 60)}`;
}

export type TimetableRow = { index: number; step: StepCard; start?: string };
/**
 * A step's start time is ONLY what the parent set: the step's own time, or its slot's time on the first step of the slot.
 * Nothing is added up from the timers (the timer is just how long the step lasts).
 */
export function timetable(r: Pick<Routine, "steps">): TimetableRow[] {
  return r.steps.map((step, index) => {
    const start = step.at || step.blockAt;
    return start ? { index, step, start } : { index, step };
  });
}

/* ---------- lessons as steps ---------- */
export const SUBJECTS: { id: string; label: string; icon: string; category: string }[] = [
  { id: "Maths", label: "Maths", icon: "extra-maths", category: "learning" },
  { id: "English", label: "English", icon: "extra-english", category: "food" },
  { id: "Science", label: "Science", icon: "extra-science", category: "play" },
  { id: "Geography", label: "Geography", icon: "extra-project-work", category: "care" },
  { id: "History", label: "History", icon: "extra-reading", category: "out" },
];
export const SEN_SUBJECT = { icon: "star", category: "calm" };
export const DEFAULT_LESSON_MINUTES = 20;

export function subjectLook(subject: string) {
  return SUBJECTS.find((s) => s.id === subject) ?? { id: subject, label: subject, ...SEN_SUBJECT };
}

export function lessonStep(ref: LessonRef, minutes = DEFAULT_LESSON_MINUTES): StepCard {
  const look = subjectLook(ref.subject);
  return {
    id: `lesson:${ref.kind}:${ref.id}`,
    label: ref.title,
    icon: look.icon,
    minutes,
    category: look.category,
    lesson: ref,
  };
}

/* ---------- packs (automatic "next lesson" steps) and block markers ---------- */
/** Mirrors NovaAccount.routines.PACKS in public/account.js. A pack step opens the next unfinished lesson of that pack each day. */
export const PACK_LIST: { id: PackId; label: string; hint: string; icon: string; category: string }[] = [
  { id: "maths", label: "Maths lesson", hint: "Next Maths lesson", icon: "extra-maths", category: "learning" },
  { id: "english", label: "English lesson", hint: "Next English lesson", icon: "extra-english", category: "food" },
  { id: "science", label: "Science lesson", hint: "Next Science lesson", icon: "extra-science", category: "play" },
  { id: "geography", label: "Geography lesson", hint: "Next Geography lesson", icon: "extra-project-work", category: "care" },
  { id: "history", label: "History lesson", hint: "Next History lesson", icon: "extra-reading", category: "out" },
  { id: "sen", label: "SEN / My Skills lesson", hint: "Next SEN / My Skills lesson", icon: "star", category: "calm" },
  { id: "fun", label: "Fun Pack", hint: "Next Fun Pack activity", icon: "play", category: "play" },
  { id: "times-tables", label: "Times Tables", hint: "Next Times Tables practice", icon: "extra-maths", category: "learning" },
  { id: "spelling", label: "Spelling", hint: "Next Spelling practice", icon: "extra-english", category: "food" },
];
export function packStep(id: PackId, minutes = DEFAULT_LESSON_MINUTES): StepCard {
  const p = PACK_LIST.find((x) => x.id === id)!;
  return { id: `pack:${id}`, label: p.label, icon: p.icon, minutes, category: p.category, pack: { id, label: p.label } };
}
export const MARKERS = [
  { id: "marker-lesson-time", label: "Lesson time", icon: "extra-start-work", category: "learning" },
  { id: "marker-fun-time", label: "Fun time", icon: "play", category: "play" },
  { id: "marker-times-tables-time", label: "Times tables time", icon: "extra-maths", category: "learning" },
];
export function markerStep(id: string): StepCard {
  const m = MARKERS.find((x) => x.id === id)!;
  return { id: m.id, label: m.label, icon: m.icon, minutes: 0, category: m.category };
}
const SUBJECT_ART: Record<string, string> = {
  Maths: "/art/maths.svg",
  English: "/art/english.svg",
  Science: "/art/science.svg",
  Geography: "/art/geography.svg",
  History: "/art/history.svg",
  "Everyday skills": "/art/my-skills.png",
};
const PACK_ART: Record<PackId, string> = {
  maths: SUBJECT_ART.Maths,
  english: SUBJECT_ART.English,
  science: SUBJECT_ART.Science,
  geography: SUBJECT_ART.Geography,
  history: SUBJECT_ART.History,
  sen: SUBJECT_ART["Everyday skills"],
  fun: "/art/fun-pack.png",
  "times-tables": "/art/times-tables.png",
  spelling: "/art/spelling.png",
};
const MARKER_ART: Record<string, string> = {
  "marker-lesson-time": "/art/learning.svg",
  "marker-fun-time": "/art/fun-pack.png",
  "marker-times-tables-time": "/art/times-tables.png",
};
/** Card art from public/art (the same pictures the Lessons page uses). null = use the normal Studio icon. */
export function artFor(step: Pick<StepCard, "id" | "lesson" | "pack">): string | null {
  if (step.pack) return PACK_ART[step.pack.id] ?? null;
  if (step.lesson) return SUBJECT_ART[step.lesson.subject] ?? SUBJECT_ART["Everyday skills"];
  return MARKER_ART[step.id] ?? null;
}

/** Where "Start lesson" goes: the shared deep link that opens that exact lesson (/learning?lesson=<id>[&tier=]). */
export function lessonHref(ref: LessonRef): string {
  const base = `/learning?lesson=${encodeURIComponent(ref.id)}`;
  return ref.kind === "sen" ? `${base}&tier=${encodeURIComponent(ref.tier || "explore")}` : base;
}

/** One record from GET /api/lessons (see public/lesson-catalogue.js). */
export type CatalogueLesson = {
  link?: string;
  pack?: string;
  id: string;
  kind: "ks2" | "sen";
  subject: string;
  title: string;
  topic?: string;
  strand?: string;
  year: number | null;
  number: number;
  tiers?: string[];
};
export const refFromRecord = (r: CatalogueLesson): LessonRef => ({
  id: r.id,
  kind: r.kind === "sen" ? "sen" : "lesson",
  title: r.title,
  subject: r.subject,
  ...(r.kind === "sen" ? { tier: r.tiers?.[0] || "explore" } : {}),
});

/* ---------- migrating the old SEN Connect week plan (senPlan) ---------- */
export type SenSlot = {
  id: string;
  time: string;
  minutes: number;
  kind: "lesson" | "activity";
  lessonId?: string;
  tier?: string;
  activity?: string;
};
export type SenPlan = { slots?: Partial<Record<DayKey, SenSlot[]>> };
const ACTIVITY_STEPS: Record<string, { label: string; from: string }> = {
  hello: { label: "Hello", from: "school-meet-staff" },
  break: { label: "Break", from: "extra-take-a-break" },
  snack: { label: "Snack", from: "snack" },
  lunch: { label: "Lunch", from: "extra-lunch" },
  sensory: { label: "Sensory break", from: "rest" },
  outside: { label: "Outside", from: "extra-play-outside" },
  move: { label: "Movement", from: "extra-play-outside" },
  quiet: { label: "Quiet time", from: "rest" },
  story: { label: "Story", from: "story" },
  play: { label: "Play", from: "play" },
  wash: { label: "Wash and care", from: "extra-wash-hands" },
  home: { label: "Home time", from: "extra-return-home" },
};
export const hasSenPlan = (plan: SenPlan | null | undefined) =>
  !!plan?.slots && DAY_KEYS.some((d) => (plan.slots?.[d]?.length ?? 0) > 0);

/**
 * Turns the old SEN Connect plan into one routine per weekday, losing nothing:
 * every slot becomes a step that keeps its time (at), minutes, lesson and tier.
 * `records` is the lesson list from /api/lessons, used for lesson titles.
 */
export function weekFromSenPlan(plan: SenPlan, records: CatalogueLesson[] = []): NonNullable<Workspace["week"]> {
  const week: NonNullable<Workspace["week"]> = {};
  for (const day of DAY_KEYS) {
    const slots = plan.slots?.[day] ?? [];
    if (!slots.length) continue;
    const used = new Set<string>();
    const unique = (id: string) => {
      let n = id;
      for (let i = 2; used.has(n); i++) n = `${id}:${i}`;
      used.add(n);
      return n;
    };
    const steps = slots.map((s, i): StepCard => {
      const at = /^([01]\d|2[0-3]):[0-5]\d$/.test(s.time) ? s.time : undefined;
      if (s.kind === "lesson" && s.lessonId) {
        const rec = records.find((r) => r.id === s.lessonId);
        const step = lessonStep(
          { id: s.lessonId, kind: "sen", title: rec?.title || "Everyday skills lesson", subject: rec?.subject || "Everyday skills", tier: s.tier || "explore" },
          s.minutes,
        );
        return { ...step, id: unique(step.id), ...(at ? { at } : {}) };
      }
      if (s.kind === "lesson") {
        return { id: unique(`learning-${i + 1}`), label: "Learning time", icon: "extra-start-work", minutes: s.minutes, category: "learning", ...(at ? { at } : {}) };
      }
      const a = ACTIVITY_STEPS[s.activity || "break"] ?? ACTIVITY_STEPS.break;
      const base = getStepById(a.from);
      return { id: unique(`${s.activity || "break"}-${i + 1}`), label: a.label, icon: base.icon, minutes: s.minutes, category: base.category, ...(at ? { at } : {}) };
    });
    week[day] = {
      templateId: "custom",
      title: DAY_LABELS[day].long,
      steps,
      updatedAt: new Date().toISOString(),
      ...(steps[0].at ? { startTime: steps[0].at } : {}),
    };
  }
  return week;
}

/* ---------- starters for the "Set up your week" flow ---------- */
export type Starter = {
  id: string;
  title: string;
  blurb: string;
  days: DayKey[];
  stepIds: string[];
};
export const STARTERS: Starter[] = [
  {
    id: "school-day",
    title: "School day",
    blurb: "Arrive, lessons, a break and lunch, then home.",
    days: WEEKDAYS,
    stepIds: ["school-meet-staff", "school-hang-coat", "school-check-timetable", "extra-maths", "extra-take-a-break", "extra-english", "extra-lunch", "extra-science", "extra-reading", "school-pack-bag"],
  },
  {
    id: "home-ed-day",
    title: "Home-ed day",
    blurb: "Get ready, learning blocks with breaks, then tidy up.",
    days: WEEKDAYS,
    stepIds: ["wake", "dress", "breakfast", "teeth", "extra-maths", "snack", "extra-english", "extra-lunch", "extra-science", "play", "extra-reading", "tidy"],
  },
  {
    id: "weekend-calm",
    title: "Weekend calm",
    blurb: "A slow, predictable day with play and rest.",
    days: WEEKEND,
    stepIds: ["wake", "breakfast", "dress", "extra-play-outside", "extra-lunch", "rest", "play", "dinner", "bath", "story"],
  },
];

export function starterRoutine(s: Starter): Routine {
  return {
    templateId: "custom",
    title: s.title,
    steps: s.stepIds.map((id) => ({ ...getStepById(id) })),
    updatedAt: new Date().toISOString(),
  };
}