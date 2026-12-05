"use client";
import { useState } from "react";
import type { Routine } from "../lib/types";
import { getNowNextThen, isRoutineComplete } from "../lib/routine";
import { routineShortName } from "../lib/data";
import { usePackView } from "./PackContext";
import ActivityPicture from "./ActivityPicture";
import Timetable from "./Timetable";
import VisualTimer from "./VisualTimer";
import Celebrate from "./Celebrate";

import { PupilSupportActions, PupilSupportPanel, usePupilSupport } from "./PupilSupport";

interface Props {
  routine: Routine;
  index: number;
  paused: boolean;
  readAloud: boolean;
  onDone: () => void;
  onStartAgain: () => void;
  onPause: () => void;
  onResume: () => void;
  onParent: () => void;
  parentLabel?: string;
}

function speak(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-GB";
  u.rate = 0.9;
  speechSynthesis.speak(u);
}

export default function ChildPlayer(p: Props) {
  const support = usePupilSupport();
  const view = usePackView();
  const [showTimer, setShowTimer] = useState(false);
  const steps = p.routine.steps;
  const done = isRoutineComplete(p.index, steps.length);
  const slots = getNowNextThen(steps, p.index);
  return (
    <section className="child-player">
      <div className="child-top">
        <div>
          <h1 className="child-title">{p.routine.title}</h1>
          {!done && (
            <>
              <p className="pupil-step-count">Step {p.index + 1} of {steps.length}</p>
              <div className="progress-dots" aria-hidden="true">
                {steps.map((s, i) => (
                  <span
                    key={s.id}
                    className={
                      i < p.index ? "is-done" : i === p.index ? "is-now" : ""
                    }
                  />
                ))}
              </div>
            </>
          )}
        </div>
        <button
          className="parent-escape"
          onClick={p.onParent}
          aria-label={p.parentLabel || "Back to parent builder"}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="ui-ic">
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d="M8 11V8a4 4 0 0 1 8 0v3" />
          </svg>
          {p.parentLabel || "Parent"}
        </button>
      </div>

      {p.paused && (
        <div className="quiet-card">
          <div className="breathe" aria-hidden="true" />
          <h2>Pause. The routine can wait.</h2>
          <p>
            Take a slow breath. When you are ready, we go back to the same step.
            Nothing is lost.
          </p>
          <button className="btn btn-primary btn-xl" onClick={p.onResume}>
            Back to the routine
          </button>
        </div>
      )}
      {support.choice && (
        <PupilSupportPanel choice={support.choice} onResume={support.resume} />
      )}
      {done && !p.paused && !support.choice && (
        <Celebrate
          title="All done"
          body={`${routineShortName(p.routine)} is finished. That is enough.`}
          cta="Start again"
          onCta={p.onStartAgain}
          secondary={p.parentLabel || "Back to parent"}
          onSecondary={p.onParent}
        />
      )}
      {!done && (
        <div hidden={p.paused || support.choice !== null}>
          <p className="sr-only" role="status">
            {slots.now ? `Now: ${slots.now.label}` : ""}
          </p>
          <div className="slots">
            {slots.now && (
              <div key={`now-${p.index}`} className="slot slot-now">
                <span className="slot-role">Now</span>
                <ActivityPicture
                  card={slots.now}
                  size="min(46vw, 210px)"
                  className="slot-pic"
                />
                <strong className="slot-label">{view(slots.now, steps).title}</strong>
                {view(slots.now, steps).sub && (
                  <span className="slot-sub">{view(slots.now, steps).sub}</span>
                )}
                {view(slots.now, steps).href && (
                  <a
                    className="btn btn-primary btn-sm start-lesson"
                    href={view(slots.now, steps).href!}
                  >
                    Start lesson
                  </a>
                )}
                {p.readAloud && (
                  <button
                    className="btn btn-ghost btn-sm speak"
                    onClick={() => speak(view(slots.now!, steps).title)}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      className="ui-ic"
                    >
                      <path d="M4 9h4l5-4v14l-5-4H4zM17 9a4 4 0 0 1 0 6" />
                    </svg>
                    Read aloud
                  </button>
                )}
              </div>
            )}
            {(["next", "then"] as const).map((role) => (
              <div key={`${role}-${p.index}`} className={`slot slot-${role}`}>
                <span className="slot-role">
                  {role === "next" ? "Next" : "Then"}
                </span>
                {slots[role] ? (
                  <>
                    <ActivityPicture
                      card={slots[role]!}
                      size={72}
                      className="slot-pic"
                    />
                    <strong className="slot-label">{view(slots[role]!, steps).title}</strong>
                  </>
                ) : (
                  <em className="slot-empty">Finished</em>
                )}
              </div>
            ))}
          </div>
          {steps.length > 2 && (
            <details className="child-plan" open>
              <summary>Today&rsquo;s plan</summary>
              <Timetable routine={p.routine} index={p.index} variant="child" />
            </details>
          )}
          {slots.now && slots.now.minutes > 0 && (
            <div hidden={!showTimer}>
              <VisualTimer
                key={`${p.index}-${slots.now.id}`}
                minutes={slots.now.minutes}
                resetKey={`${p.index}-${slots.now.id}`}
                running={showTimer && !p.paused && !support.choice}
              />
            </div>
          )}
          <button
            className="btn btn-primary btn-xl done-btn"
            onClick={p.onDone}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="ui-ic">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
            Done
          </button>
          <PupilSupportActions
            onRequest={support.request}
            showTimer={showTimer}
            onTimerToggle={slots.now && slots.now.minutes > 0 ? () => setShowTimer((visible) => !visible) : undefined}
          />
          <button className="calm-btn" onClick={p.onPause}>
            Need a pause? Calm Reset
          </button>
        </div>
      )}
    </section>
  );
}
