import type {
  Routine,
  StepCard,
  NowNextThenSlots,
  FirstThenPair,
} from "./types";
export const MINUTES = [0, 1, 2, 3, 4, 5, 8, 10, 15, 20, 25, 30, 45, 60];
const valid = (r: Routine, i: number) =>
  Number.isInteger(i) && i >= 0 && i < r.steps.length;
const update = (r: Routine, steps: StepCard[]): Routine => ({
  ...r,
  steps,
  updatedAt: new Date().toISOString(),
});
export function addStep(r: Routine, c: StepCard): Routine {
  return r.steps.some((x) => x.id === c.id)
    ? r
    : update(r, [...r.steps, { ...c }]);
}
export function removeStep(r: Routine, i: number): Routine {
  return valid(r, i)
    ? update(
        r,
        r.steps.filter((_, j) => i !== j),
      )
    : r;
}
export function moveStep(r: Routine, i: number, d: -1 | 1): Routine {
  if (!valid(r, i) || !valid(r, i + d)) return r;
  const a = [...r.steps];
  [a[i], a[i + d]] = [a[i + d], a[i]];
  return update(r, a);
}
export function reorderStep(r: Routine, from: number, to: number): Routine {
  if (!valid(r, from) || !valid(r, to) || from === to) return r;
  const a = [...r.steps];
  const [moved] = a.splice(from, 1);
  a.splice(to, 0, moved);
  return update(r, a);
}
export function setMinutes(r: Routine, i: number, m: number): Routine {
  return valid(r, i) && MINUTES.includes(m)
    ? update(
        r,
        r.steps.map((x, j) => (j === i ? { ...x, minutes: m } : x)),
      )
    : r;
}
export function getNowNextThen(s: StepCard[], i: number): NowNextThenSlots {
  return { now: s[i] ?? null, next: s[i + 1] ?? null, then: s[i + 2] ?? null };
}
export const canUseChildMode = (s: StepCard[]) => s.length >= 1;
export const canUseFirstThen = (s: StepCard[]) => s.length >= 2;
export function getFirstThenPair(s: StepCard[]): FirstThenPair | null {
  return s.length < 2 ? null : { first: s[0], then: s[1] };
}
export const nextChildIndex = (i: number, length: number) => i + 1;
export const isRoutineComplete = (i: number, length: number) =>
  length === 0 || i >= length;

export function renameStep(
  routine: Routine,
  index: number,
  label: string,
): Routine {
  label = label.trim();
  if (!label || label.length > 40 || !routine.steps[index]) return routine;
  return {
    ...routine,
    steps: routine.steps.map((s, i) => (i === index ? { ...s, label } : s)),
    updatedAt: new Date().toISOString(),
  };
}
