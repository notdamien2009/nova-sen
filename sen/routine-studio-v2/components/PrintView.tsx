"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Routine } from "../lib/types";
import { createRoutineFromTemplate } from "../lib/data";
import { decodeRoutine } from "../lib/share";
import { loadState } from "../lib/storage";
import PrintableSchedule, { type PrintLayout } from "./PrintableSchedule";
import Logo from "./Logo";

const LAYOUTS: [PrintLayout, string, string][] = [
  ["vertical", "List", "Top to bottom, with tick boxes"],
  ["horizontal", "Strip", "Big picture cards in rows"],
  ["cutouts", "Cut-out cards", "Cut out and stick on with Velcro"],
  ["pair", "First / Then", "Two big cards"],
];

export default function PrintView() {
  const [routine, setRoutine] = useState<Routine>(() =>
    createRoutineFromTemplate("morning"),
  );
  const [layout, setLayout] = useState<PrintLayout>("vertical");
  const [scale, setScale] = useState(1);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const s = loadState();
    if (s) {
      setRoutine(s.routine);
      if (s.theme) document.documentElement.dataset.theme = s.theme;
    }
    const incoming = decodeRoutine(location.hash);
    if (incoming) setRoutine(incoming);
  }, []);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(Math.min(1, el.clientWidth / 794));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <main className="print-page" id="main">
      <div className="no-print print-controls">
        <div className="print-top">
          <Logo href="/studio" size={34} />
          <Link className="btn btn-ghost btn-sm" href="/studio">
            ← Back to studio
          </Link>
        </div>
        <h1>Print “{routine.title}”</h1>
        <p className="muted">
          Choose a layout, then print on A4 portrait. Turn on “Background
          graphics” in the print settings for the coloured picture tiles.
        </p>
        <div className="layout-grid" role="group" aria-label="Print layout">
          {LAYOUTS.map(([id, name, hint]) => (
            <button
              key={id}
              className={`layout-opt lo-${id}`}
              aria-pressed={layout === id}
              onClick={() => setLayout(id)}
            >
              <span className="lo-thumb" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
              </span>
              <strong>{name}</strong>
              <small>{hint}</small>
            </button>
          ))}
        </div>
        {layout === "pair" && routine.steps.length < 2 && (
          <p className="notice">First / Then needs two steps in the routine.</p>
        )}
        <button
          className="btn btn-primary btn-lg"
          onClick={() => window.print()}
        >
          Print this page
        </button>
      </div>
      <div className="sheet-preview" ref={box}>
        <div
          className="sheet-scale"
          style={{ transform: `scale(${scale})`, height: `${1123 * scale}px` }}
        >
          <PrintableSchedule routine={routine} layout={layout} />
        </div>
      </div>
    </main>
  );
}
