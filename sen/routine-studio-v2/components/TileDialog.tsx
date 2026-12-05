"use client";
import { useEffect, useRef, useState } from "react";
import type { DayKey, Workspace } from "../lib/types";
import { DAY_KEYS, DAY_LABELS } from "../lib/week";
import { cellOf, slotsOf, tilesOf, type CellRef } from "../lib/grid";
import ActivityPicture from "./ActivityPicture";
import MinutesSelect from "./MinutesSelect";
import { usePackView } from "./PackContext";

export interface TileActions {
  onMinutes: (stepId: string, m: number) => void;
  onTime: (stepId: string, t: string) => void;
  onRemoveStep: (stepId: string) => void;
  onRemoveTile: () => void;
  onMoveBy: (dir: -1 | 1) => void;
  onMoveTo: (day: DayKey, slot: string, copy: boolean) => void;
}

/** Details for one tile: its steps, timers, an optional time per step, remove, and the keyboard-friendly "Move to / Copy to". */
export default function TileDialog({ ws, at, onClose, ...a }: TileActions & { ws: Workspace; at: CellRef; onClose: () => void }) {
  const slots = slotsOf(ws);
  const tile = tilesOf(cellOf(ws, at.day, at.slot))[at.tile];
  const [day, setDay] = useState<DayKey>(at.day);
  const [slot, setSlot] = useState(at.slot);
  const view = usePackView();
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    btn.current?.focus();
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  useEffect(() => {
    if (!tile) onClose();
  }, [tile, onClose]);
  if (!tile) return null;
  const slotTitle = slots.find((s) => s.id === at.slot)?.title ?? "";
  return (
    <div className="dialog-backdrop" onClick={onClose}>
      <div className="dialog td" role="dialog" aria-modal="true" aria-labelledby="td-title" onClick={(e) => e.stopPropagation()}>
        <p className="eyebrow">{DAY_LABELS[at.day].long} · {slotTitle}</p>
        <h2 id="td-title">{tile.label}</h2>
        <ol className="rb-steps">
          {tile.steps.map((s) => {
            const pv = s.pack ? view(s) : null;
            return (
              <li key={s.id} className="rb-step">
                <ActivityPicture card={s} size={32} />
                <span className="rb-step-label">
                  {pv?.title ?? s.label}
                  {pv?.sub && <small className="muted"> · {pv.sub}</small>}
                </span>
                <label className="minutes-select">
                  <span>Time</span>
                  <input type="time" className="wg-time" value={s.at ?? ""} aria-label={`Optional time for ${s.label}`} onChange={(e) => a.onTime(s.id, e.target.value)} />
                </label>
                <MinutesSelect value={s.minutes} label={s.label} onChange={(m) => a.onMinutes(s.id, m)} />
                {tile.steps.length > 1 && (
                  <button type="button" className="icon-btn remove" aria-label={`Remove ${s.label}`} onClick={() => a.onRemoveStep(s.id)}>×</button>
                )}
              </li>
            );
          })}
        </ol>
        <div className="td-move">
          <label>
            <span>Day</span>
            <select value={day} onChange={(e) => setDay(e.target.value as DayKey)}>
              {DAY_KEYS.map((d) => <option key={d} value={d}>{DAY_LABELS[d].long}</option>)}
            </select>
          </label>
          <label>
            <span>Slot</span>
            <select value={slot} onChange={(e) => setSlot(e.target.value)}>
              {slots.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
            </select>
          </label>
          <button type="button" className="btn btn-soft btn-sm" onClick={() => { a.onMoveTo(day, slot, false); onClose(); }}>Move to…</button>
          <button type="button" className="btn btn-soft btn-sm" onClick={() => { a.onMoveTo(day, slot, true); onClose(); }}>Copy to…</button>
        </div>
        <div className="dialog-actions">
          <button ref={btn} type="button" className="btn btn-primary" onClick={onClose}>Done</button>
          <button type="button" className="btn btn-soft" onClick={() => a.onMoveBy(-1)}>↑ Up</button>
          <button type="button" className="btn btn-soft" onClick={() => a.onMoveBy(1)}>↓ Down</button>
          <button type="button" className="btn btn-ghost" onClick={() => { a.onRemoveTile(); onClose(); }}>Remove from this slot</button>
        </div>
      </div>
    </div>
  );
}

