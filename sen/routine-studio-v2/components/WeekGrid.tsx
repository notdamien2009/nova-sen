"use client";
import { memo, useEffect, useState } from "react";
import type { DayKey, Slot, StepCard, Workspace } from "../lib/types";
import { DAY_KEYS, DAY_LABELS } from "../lib/week";
import { partsOf, slotsOf, tilesOf, type CellRef } from "../lib/grid";
import ActivityPicture from "./ActivityPicture";
import { useDnd } from "./dnd";

export interface GridProps {
  ws: Workspace;
  today: DayKey;
  activeDay?: DayKey;
  onSelectDay: (d: DayKey) => void;
  onOpenTile: (r: CellRef) => void;
  onFold: (part: string) => void;
  onDense: () => void;
  onAddSlot: (afterId: string | null, part?: string) => void;
  onRenameSlot: (id: string, title: string) => void;
  onSlotTime: (id: string, time: string) => void;
  onMoveSlot: (id: string, dir: -1 | 1) => void;
  onRemoveSlot: (id: string) => void;
  onCopyRow: (id: string) => void;
}

function useNarrow() {
  const [n, setN] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(max-width: 1099px)");
    const f = () => setN(m.matches);
    f();
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  return n;
}

const Cell = memo(function Cell({
  day,
  slot,
  title,
  steps,
  overIndex,
  today,
  onOpen,
}: {
  day: DayKey;
  slot: string;
  title: string;
  steps: StepCard[];
  overIndex: number | undefined;
  today: boolean;
  onOpen: (r: CellRef) => void;
}) {
  const dnd = useDnd();
  const tiles = tilesOf(steps);
  const line = <div className="wg-drop-line" aria-hidden="true" />;
  return (
    <div
      className={`wg-cell ${today ? "is-today" : ""} ${overIndex !== undefined ? "is-over" : ""} ${dnd.armed ? "is-armable" : ""}`}
      data-cell={`${day}|${slot}`}
      role="group"
      aria-label={`${DAY_LABELS[day].long}, ${title}${tiles.length ? `, ${tiles.length} ${tiles.length === 1 ? "item" : "items"}` : ", empty"}`}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest(".wg-tile")) return;
        dnd.tap({ type: "cell", day, slot });
      }}
    >
      {tiles.map((t, i) => (
        <div key={t.key} style={{ display: "contents" }}>
          {overIndex === i && line}
          <div
            className={`wg-tile ${t.group ? "is-group" : ""}`}
            data-tile
            {...dnd.source(() => ({ kind: "tile", label: t.label, ref: { day, slot, tile: i } }))}
          >
            <button
              type="button"
              className="wg-tile-btn"
              onClick={() => onOpen({ day, slot, tile: i })}
              aria-label={`${t.label}${t.group ? `, ${t.steps.length} steps` : t.steps[0].pack ? ", next lesson in order" : ""}. Open details`}
            >
              <ActivityPicture card={t.steps[0]} size={30} />
              <span className="wg-tile-label">{t.label}</span>
              {t.group ? <small className="wg-tile-n">{t.steps.length}</small> : t.steps[0].pack ? <small className="wg-tile-n">next</small> : null}
            </button>
            <span className="dnd-grip" aria-hidden="true">⋮⋮</span>
          </div>
        </div>
      ))}
      {(overIndex === -1 || (overIndex !== undefined && overIndex >= tiles.length)) && line}
      {tiles.length === 0 && overIndex === undefined && (
        <span className="wg-empty" aria-hidden="true">
          {dnd.armed ? "Tap to add" : "+"}
        </span>
      )}
    </div>
  );
});

function RowLabel({ slot, next, index, count, p }: { slot: Slot; next: string; index: number; count: number; p: GridProps }) {
  const dnd = useDnd();
  const [name, setName] = useState(slot.title);
  useEffect(() => setName(slot.title), [slot.title]);
  const over = dnd.over?.target.type === "slot" && dnd.over.target.before === slot.id;
  return (
    <div
      className={`wg-label ${over ? "is-over-row" : ""}`}
      data-slot-row={slot.id}
      data-slot-next={next}
      {...dnd.source(() => ({ kind: "slot", label: slot.title, id: slot.id }))}
    >
      <span className="dnd-grip" aria-hidden="true">⋮⋮</span>
      <div className="wg-label-main">
        <input
          className="wg-name"
          value={name}
          maxLength={40}
          aria-label={`Name of slot ${slot.title}`}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => (name.trim() && name !== slot.title ? p.onRenameSlot(slot.id, name) : setName(slot.title))}
          onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
        />
        <input
          className="wg-time"
          type="time"
          value={slot.time ?? ""}
          aria-label={`Time for ${slot.title} (optional)`}
          title="Optional time. Leave it blank (--:--) if you don't need one."
          onChange={(e) => p.onSlotTime(slot.id, e.target.value)}
        />
      </div>
      <div className="wg-label-tools" role="group" aria-label={`${slot.title} slot tools`}>
        <button type="button" className="icon-btn" disabled={index === 0} aria-label={`Move ${slot.title} up`} title="Move slot up" onClick={() => p.onMoveSlot(slot.id, -1)}>↑</button>
        <button type="button" className="icon-btn" disabled={index === count - 1} aria-label={`Move ${slot.title} down`} title="Move slot down" onClick={() => p.onMoveSlot(slot.id, 1)}>↓</button>
        <button type="button" className="icon-btn" aria-label={`Add a slot after ${slot.title}`} title="Add a slot below" onClick={() => p.onAddSlot(slot.id)}>+</button>
        <button type="button" className="icon-btn" aria-label={`Copy ${slot.title} across the week`} title="Copy this row across the week" onClick={() => p.onCopyRow(slot.id)}>⇉</button>
        <button type="button" className="icon-btn remove" aria-label={`Delete slot ${slot.title}`} title="Delete slot" onClick={() => p.onRemoveSlot(slot.id)}>×</button>
      </div>
    </div>
  );
}

export default function WeekGrid(p: GridProps) {
  const dnd = useDnd();
  const narrow = useNarrow();
  const slots = slotsOf(p.ws);
  const parts = partsOf(slots);
  const folded = new Set(p.ws.folded ?? []);
  const days: DayKey[] = narrow ? [p.activeDay ?? p.today] : DAY_KEYS;
  const overCell = dnd.over?.target.type === "cell" ? dnd.over.target : null;
  const overDay = dnd.over?.target.type === "day" ? dnd.over.target.day : null;
  const cols = `${narrow ? "120px" : "156px"} repeat(${days.length}, minmax(0, 1fr))`;
  const [touch, setTouch] = useState<number | null>(null);
  // Day headers stick just under the Studio top bar (the page itself scrolls, not the grid).
  useEffect(() => {
    const bar = document.querySelector<HTMLElement>(".studio-top");
    if (!bar) return;
    const set = () => document.documentElement.style.setProperty("--wg-top", `${bar.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(bar);
    return () => ro.disconnect();
  }, []);
  const swipe = (dx: number) => {
    if (!narrow || Math.abs(dx) < 60) return;
    const cur = DAY_KEYS.indexOf(p.activeDay ?? p.today);
    const nxt = DAY_KEYS[Math.min(6, Math.max(0, cur + (dx < 0 ? 1 : -1)))];
    if (nxt) p.onSelectDay(nxt);
  };
  return (
    <div className="wg-wrap">
      {narrow && (
        <div className="wg-daytabs" role="tablist" aria-label="Choose a day">
          {DAY_KEYS.map((d) => (
            <button key={d} role="tab" type="button" aria-selected={d === (p.activeDay ?? p.today)} className={`wg-daytab ${d === p.today ? "is-today" : ""}`} onClick={() => p.onSelectDay(d)}>
              {DAY_LABELS[d].short}
            </button>
          ))}
        </div>
      )}
      <div className="wg-toolbar">
        <button type="button" className="btn btn-ghost btn-sm" aria-pressed={!!p.ws.dense} onClick={p.onDense}>
          {p.ws.dense ? "Roomier view" : "Denser view"}
        </button>
        <button type="button" className="btn btn-soft btn-sm" onClick={() => p.onAddSlot(null)}>
          + Add a slot
        </button>
      </div>
      <div
        className={`wg-scroll ${p.ws.dense ? "is-dense" : ""}`}
        onTouchStart={(e) => setTouch(e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touch !== null) swipe(e.changedTouches[0].clientX - touch);
          setTouch(null);
        }}
      >
        <div className="wg" style={{ gridTemplateColumns: cols }} role="group" aria-label="Week timetable">
          <div className="wg-corner">Slot</div>
          {days.map((d) => (
            <button
              key={d}
              type="button"
              className={`wg-day ${d === p.today ? "is-today" : ""} ${d === overDay ? "is-over" : ""}`}
              data-day-chip={d}
              aria-pressed={d === p.activeDay}
              aria-label={`${DAY_LABELS[d].long}${d === p.today ? ", today" : ""}. Show this day in the child preview`}
              onClick={() => p.onSelectDay(d)}
            >
              {DAY_LABELS[d].short}
              {d === p.today && <span className="wg-today">Today</span>}
            </button>
          ))}
          {parts.map(({ part, slots: ps }) => {
            const open = !folded.has(part);
            return (
              <div key={part} style={{ display: "contents" }}>
                <div className="wg-part">
                  <button type="button" className="wg-part-btn" aria-expanded={open} onClick={() => p.onFold(part)}>
                    <span aria-hidden="true">{open ? "▾" : "▸"}</span> {part} <small>{ps.length} {ps.length === 1 ? "slot" : "slots"}</small>
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => p.onAddSlot(ps[ps.length - 1].id, part)}>
                    + Add a slot here
                  </button>
                </div>
                {open &&
                  ps.map((s) => {
                    const i = slots.findIndex((x) => x.id === s.id);
                    return (
                      <div key={s.id} style={{ display: "contents" }}>
                        <RowLabel slot={s} next={slots[i + 1]?.id ?? ""} index={i} count={slots.length} p={p} />
                        {days.map((d) => (
                          <Cell
                            key={d}
                            day={d}
                            slot={s.id}
                            title={s.title}
                            steps={p.ws.week?.[d]?.blocks?.find((b) => b.id === s.id)?.steps ?? EMPTY}
                            overIndex={overCell && overCell.day === d && overCell.slot === s.id ? (overCell.index ?? -1) : undefined}
                            today={d === p.today}
                            onOpen={p.onOpenTile}
                          />
                        ))}
                      </div>
                    );
                  })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
const EMPTY: StepCard[] = [];

