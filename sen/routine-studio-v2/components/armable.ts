"use client";
import { useDnd, type Payload } from "./dnd";

/** Props for a palette button: drag it onto the week, or tap it to "arm" it and then tap a slot (the phone and keyboard way). */
export function useArmable() {
  const dnd = useDnd();
  return (get: () => Payload, direct?: () => void) => {
    const p = get();
    const armed = dnd.armed?.label === p.label && dnd.armed.kind === p.kind;
    return {
      ...dnd.source(get),
      "aria-pressed": direct ? undefined : armed,
      onClick: () => {
        if (direct) return direct();
        dnd.arm(armed ? null : p);
      },
    };
  };
}
