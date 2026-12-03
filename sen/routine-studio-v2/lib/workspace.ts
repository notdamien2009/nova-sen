import type { Routine, TemplateId, Workspace } from "./types";
import { createRoutineFromTemplate } from "./data";

/**
 * Tapping a template tile switches the routine you are editing.
 * It never adds another saved routine.
 */
export function switchTemplate(
  workspace: Workspace,
  current: Routine,
  templateId: Exclude<TemplateId, "custom">,
): { workspace: Workspace; routine: Routine } {
  const routine = createRoutineFromTemplate(templateId);
  return {
    routine,
    workspace: {
      ...workspace,
      routines: workspace.routines.map((r) =>
        r.id === workspace.active ? { ...r, routine } : r,
      ),
    },
  };
}

/** True when the routine still matches its template exactly (safe to switch without asking). */
export function isUntouched(r: Routine): boolean {
  if (r.templateId === "custom") return r.steps.length === 0;
  const t = createRoutineFromTemplate(r.templateId);
  return (
    t.title === r.title &&
    t.steps.length === r.steps.length &&
    t.steps.every(
      (s, i) =>
        s.id === r.steps[i].id &&
        s.minutes === r.steps[i].minutes &&
        s.label === r.steps[i].label &&
        !r.steps[i].photoDataUrl,
    )
  );
}

export function defaultWorkspace(routine: Routine): Workspace {
  return {
    active: "initial",
    profiles: ["Family"],
    routines: [{ id: "initial", profile: "Family", routine }],
    custom: [],
  };
}
