"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PointerEvent as RPE, type ReactNode } from "react";
import type { DayKey, StepCard } from "../lib/types";
import type { CellRef } from "../lib/grid";

/**
 * Pointer-events drag and drop (mouse, pen AND touch), no libraries.
 *  - Mouse / pen: press and move on any tile. Touch: press and move on the grip (.dnd-grip) so the page can still scroll.
 *  - Tap-to-add: tap a palette tile to "arm" it, then tap a grid cell (also the way to do it on a phone).
 *  - Auto-scroll near the edges of the window and of the scrolling panel under the pointer.
 *  - Alt / Ctrl / Cmd while dropping copies instead of moving.
 */
export type Payload =
  | { kind: "steps"; label: string; steps: StepCard[]; group?: { title: string } }
  | { kind: "tile"; label: string; ref: CellRef }
  | { kind: "slot"; label: string; id: string };
export type Target =
  | { type: "cell"; day: DayKey; slot: string; index?: number }
  | { type: "day"; day: DayKey }
  | { type: "slot"; before: string | null };
export type Over = { key: string; target: Target } | null;

type Ctx = {
  dragging: Payload | null;
  over: Over;
  armed: Payload | null;
  arm: (p: Payload | null) => void;
  source: (get: () => Payload) => { onPointerDown: (e: RPE<HTMLElement>) => void; "data-dnd-source": string };
  tap: (t: Target) => boolean;
};
const C = createContext<Ctx>({ dragging: null, over: null, armed: null, arm() {}, source: () => ({ onPointerDown() {}, "data-dnd-source": "" }), tap: () => false });
export const useDnd = () => useContext(C);

const keyOf = (t: Target) => (t.type === "cell" ? `c|${t.day}|${t.slot}|${t.index ?? "end"}` : t.type === "day" ? `d|${t.day}` : `s|${t.before ?? "end"}`);

function targetAt(x: number, y: number, payload: Payload): Over {
  const el = document.elementFromPoint(x, y) as HTMLElement | null;
  if (!el) return null;
  if (payload.kind === "slot") {
    const row = el.closest<HTMLElement>("[data-slot-row]");
    if (!row) return null;
    const r = row.getBoundingClientRect();
    const id = row.dataset.slotRow as string;
    const before = y < r.top + r.height / 2 ? id : (row.dataset.slotNext ?? null);
    const t: Target = { type: "slot", before: before === "" ? null : before };
    return { key: keyOf(t), target: t };
  }
  const chip = el.closest<HTMLElement>("[data-day-chip]");
  if (chip) {
    const t: Target = { type: "day", day: chip.dataset.dayChip as DayKey };
    return { key: keyOf(t), target: t };
  }
  const cell = el.closest<HTMLElement>("[data-cell]");
  if (!cell) return null;
  const [day, slot] = (cell.dataset.cell as string).split("|");
  const tiles = [...cell.querySelectorAll<HTMLElement>("[data-tile]")];
  let index: number | undefined;
  for (let i = 0; i < tiles.length; i++) {
    const r = tiles[i].getBoundingClientRect();
    if (y < r.top + r.height / 2) {
      index = i;
      break;
    }
  }
  const t: Target = { type: "cell", day: day as DayKey, slot, index };
  return { key: keyOf(t), target: t };
}

function scrollParent(el: HTMLElement | null): HTMLElement | null {
  for (let n = el; n && n !== document.body; n = n.parentElement) {
    const o = getComputedStyle(n).overflowY;
    if ((o === "auto" || o === "scroll") && n.scrollHeight > n.clientHeight + 4) return n;
  }
  return null;
}

export function DndProvider({
  children,
  onDrop,
  onTap,
}: {
  children: ReactNode;
  onDrop: (p: Payload, t: Target, copy: boolean) => void;
  onTap: (p: Payload, t: Target) => void;
}) {
  const [dragging, setDragging] = useState<Payload | null>(null);
  const [over, setOver] = useState<Over>(null);
  const [armed, setArmed] = useState<Payload | null>(null);
  const st = useRef<{ get: () => Payload; x0: number; y0: number; started: boolean; payload?: Payload; x: number; y: number; id: number } | null>(null);
  const ghost = useRef<HTMLDivElement | null>(null);
  const raf = useRef(0);
  const overRef = useRef<Over>(null);
  const cb = useRef({ onDrop, onTap });
  cb.current = { onDrop, onTap };

  const stopScroll = () => cancelAnimationFrame(raf.current);
  const loop = useCallback(() => {
    const s = st.current;
    if (!s?.started) return;
    const edge = 64;
    const speed = (d: number) => Math.ceil(((edge - d) / edge) * 18);
    if (s.y < edge) window.scrollBy(0, -speed(s.y));
    else if (window.innerHeight - s.y < edge) window.scrollBy(0, speed(window.innerHeight - s.y));
    const sp = scrollParent(document.elementFromPoint(s.x, s.y) as HTMLElement | null);
    if (sp) {
      const r = sp.getBoundingClientRect();
      if (s.y - r.top < edge) sp.scrollTop -= speed(s.y - r.top);
      else if (r.bottom - s.y < edge) sp.scrollTop += speed(r.bottom - s.y);
      if (s.x - r.left < edge) sp.scrollLeft -= speed(s.x - r.left);
      else if (r.right - s.x < edge) sp.scrollLeft += speed(r.right - s.x);
    }
    raf.current = requestAnimationFrame(loop);
  }, []);

  const move = useCallback(
    (e: PointerEvent) => {
      const s = st.current;
      if (!s || e.pointerId !== s.id) return;
      s.x = e.clientX;
      s.y = e.clientY;
      if (!s.started) {
        if (Math.hypot(e.clientX - s.x0, e.clientY - s.y0) < 6) return;
        s.started = true;
        s.payload = s.get();
        setDragging(s.payload);
        document.body.classList.add("dnd-active");
        raf.current = requestAnimationFrame(loop);
      }
      if (e.cancelable) e.preventDefault();
      if (ghost.current) ghost.current.style.transform = `translate(${e.clientX + 12}px, ${e.clientY + 12}px)`;
      const o = targetAt(e.clientX, e.clientY, s.payload as Payload);
      if ((o?.key ?? null) !== (overRef.current?.key ?? null)) {
        overRef.current = o;
        setOver(o);
      }
    },
    [loop],
  );
  const end = useCallback(
    (drop: boolean, e?: PointerEvent) => {
      const s = st.current;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
      window.removeEventListener("keydown", key);
      stopScroll();
      st.current = null;
      document.body.classList.remove("dnd-active");
      const o = overRef.current;
      overRef.current = null;
      setOver(null);
      setDragging(null);
      if (s?.started) {
        // The press-and-move must not also count as a click on the tile.
        const swallow = (ev: Event) => {
          ev.stopPropagation();
          ev.preventDefault();
        };
        window.addEventListener("click", swallow, { capture: true, once: true });
        setTimeout(() => window.removeEventListener("click", swallow, true), 60);
        if (drop && o && s.payload) cb.current.onDrop(s.payload, o.target, !!(e && (e.altKey || e.ctrlKey || e.metaKey)));
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [move],
  );
  const up = useCallback((e: PointerEvent) => end(true, e), [end]);
  const cancel = useCallback(() => end(false), [end]);
  const key = useCallback((e: KeyboardEvent) => e.key === "Escape" && end(false), [end]);

  const source = useCallback(
    (get: () => Payload) => ({
      "data-dnd-source": "1",
      onPointerDown: (e: RPE<HTMLElement>) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        const t = e.target as HTMLElement;
        if (e.pointerType === "touch" && !t.closest(".dnd-grip")) return;
        if (t.closest("input,select,textarea,[data-no-drag]")) return;
        st.current = { get, x0: e.clientX, y0: e.clientY, started: false, x: e.clientX, y: e.clientY, id: e.pointerId };
        window.addEventListener("pointermove", move, { passive: false });
        window.addEventListener("pointerup", up);
        window.addEventListener("pointercancel", cancel);
        window.addEventListener("keydown", key);
      },
    }),
    [move, up, cancel, key],
  );
  useEffect(() => () => end(false), [end]);

  const arm = useCallback((p: Payload | null) => setArmed(p), []);
  const tap = useCallback(
    (t: Target) => {
      if (!armed) return false;
      cb.current.onTap(armed, t);
      return true;
    },
    [armed],
  );
  const value = useMemo(() => ({ dragging, over, armed, arm, source, tap }), [dragging, over, armed, arm, source, tap]);
  return (
    <C.Provider value={value}>
      {children}
      {dragging && (
        <div ref={ghost} className="dnd-ghost" aria-hidden="true">
          {dragging.label}
        </div>
      )}
    </C.Provider>
  );
}
