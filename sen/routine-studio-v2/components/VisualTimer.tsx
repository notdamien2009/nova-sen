"use client";
import { useEffect, useRef, useState } from "react";

interface Props {
  minutes: number;
  resetKey: string | number;
  running: boolean;
}

/** A soft filling bar. It never shows numbers and never ends the step by itself. */
export default function VisualTimer({ minutes, resetKey, running }: Props) {
  const [progress, setProgress] = useState(0);
  const elapsed = useRef(0);
  useEffect(() => {
    elapsed.current = 0;
    setProgress(0);
  }, [minutes, resetKey]);
  useEffect(() => {
    if (!running || minutes <= 0) return;
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      elapsed.current += now - last;
      last = now;
      const p = Math.min(100, (elapsed.current / (minutes * 60000)) * 100);
      setProgress(p);
      if (p >= 100) clearInterval(id);
    }, 200);
    return () => clearInterval(id);
  }, [minutes, resetKey, running]);
  if (minutes <= 0) return null;
  const finished = progress >= 100;
  return (
    <div className={`timer ${finished ? "is-finished" : ""}`}>
      <div className="timer-label">
        <span className="timer-dot" aria-hidden="true" />
        {finished
          ? "Take your time — tap Done when you are ready"
          : "Time is passing — no rush"}
      </div>
      <div className="track" aria-hidden="true">
        <div style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}
