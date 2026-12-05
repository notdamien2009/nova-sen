"use client";
import { useEffect, useState } from "react";
import type { DayKey, Slot } from "../lib/types";
import { DAY_KEYS, DAY_LABELS } from "../lib/week";
import { useDnd, type Payload } from "./dnd";

/** Shown while a palette tile is "armed" (tapped). Tap a slot in the grid, or use these menus: the keyboard and screen-reader way to add. */
export default function ArmedBar({ slots, day, onAdd }: { slots: Slot[]; day: DayKey; onAdd: (p: Payload, day: DayKey, slot: string) => void }) {
  const dnd = useDnd();
  const [d, setD] = useState<DayKey>(day);
  const [s, setS] = useState(slots[0]?.id ?? "");
  useEffect(() => setD(day), [day]);
  useEffect(() => {
    if (dnd.armed) {
      const k = (e: KeyboardEvent) => e.key === "Escape" && dnd.arm(null);
      window.addEventListener("keydown", k);
      return () => window.removeEventListener("keydown", k);
    }
  }, [dnd]);
  if (!dnd.armed) return null;
  const p = dnd.armed;
  return (
    <div className="armed-bar" role="region" aria-label="Add to the week">
      <span className="armed-text">
        <strong>{p.label}</strong> is ready. Tap a slot in the week, or choose here:
      </span>
      <select aria-label="Day" value={d} onChange={(e) => setD(e.target.value as DayKey)}>
        {DAY_KEYS.map((k) => <option key={k} value={k}>{DAY_LABELS[k].long}</option>)}
      </select>
      <select aria-label="Slot" value={s} onChange={(e) => setS(e.target.value)}>
        {slots.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}
      </select>
      <button type="button" className="btn btn-primary btn-sm" onClick={() => { onAdd(p, d, s); }}>Add</button>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => dnd.arm(null)}>Cancel</button>
    </div>
  );
}
