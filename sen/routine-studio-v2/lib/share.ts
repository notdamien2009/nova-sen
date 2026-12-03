import type { Routine, StepCard } from "./types";
import { iconFor, isTemplateId } from "./data";

/**
 * Share links carry the routine in the #hash, so nothing is sent to a server.
 * v2 adds the routine type (t) and picture (i). v1 links still open.
 */
export function encodeRoutine(r: Routine): string {
  return (
    "#r=" +
    encodeURIComponent(
      JSON.stringify({
        v: 2,
        t: r.templateId,
        title: r.title,
        steps: r.steps.map(({ id, label, icon, minutes }) => ({
          id,
          label,
          i: icon,
          minutes,
        })),
      }),
    )
  );
}

export function decodeRoutine(hash: string): Routine | null {
  try {
    if (!hash.startsWith("#r=") || hash.length > 10000) return null;
    const x = JSON.parse(decodeURIComponent(hash.slice(3)));
    if (
      (x.v !== 1 && x.v !== 2) ||
      typeof x.title !== "string" ||
      x.title.length > 80
    )
      return null;
    if (!Array.isArray(x.steps) || x.steps.length > 200) return null;
    const ids = new Set<string>();
    const steps: StepCard[] = x.steps.map((s: Record<string, unknown>) => {
      if (
        typeof s.id !== "string" ||
        ids.has(s.id) ||
        typeof s.label !== "string" ||
        s.label.length > 40 ||
        !Number.isInteger(s.minutes) ||
        (s.minutes as number) < 0 ||
        (s.minutes as number) > 180
      )
        throw Error("bad step");
      ids.add(s.id);
      const icon = iconFor({
        id: s.id,
        icon: typeof s.i === "string" ? s.i : undefined,
      });
      return { id: s.id, label: s.label, icon, minutes: s.minutes as number };
    });
    const templateId = isTemplateId(x.t)
      ? x.t
      : x.v === 1
        ? "morning"
        : "custom";
    return {
      title: x.title,
      templateId,
      steps,
      updatedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}
