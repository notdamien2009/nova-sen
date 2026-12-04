"use client";
import type { FirstThenPair } from "../lib/types";
import ActivityPicture from "./ActivityPicture";
import Celebrate from "./Celebrate";
import { PupilSupportActions, PupilSupportPanel, usePupilSupport } from "./PupilSupport";

interface Props {
  pair: FirstThenPair;
  stage: 0 | 1 | 2;
  onDone: () => void;
  onStartAgain: () => void;
  onParent: () => void;
}

export default function FirstThenBoard(p: Props) {
  const support = usePupilSupport();
  return (
    <section className="child-player first-then-mode">
      <div className="child-top">
        <h1 className="child-title">First, then</h1>
        <button
          className="parent-escape"
          onClick={p.onParent}
          aria-label="Back to parent builder"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="ui-ic">
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d="M8 11V8a4 4 0 0 1 8 0v3" />
          </svg>
          Parent
        </button>
      </div>
      {support.choice && (
        <PupilSupportPanel choice={support.choice} onResume={support.resume} />
      )}
      {p.stage === 2 ? (
        <Celebrate
          title="Both done"
          body="Nice and calm. You can run First / Then again, or go back to the full routine."
          cta="Start again"
          onCta={p.onStartAgain}
          secondary="Back to parent"
          onSecondary={p.onParent}
        />
      ) : (
        <div hidden={support.choice !== null}>
          <p className="sr-only" role="status">
            {p.stage === 0 ? `First: ${p.pair.first.label}` : `Then: ${p.pair.then.label}`}
          </p>
          <div className="ft-board">
            {[p.pair.first, p.pair.then].map((c, i) => (
              <div
                key={c.id}
                className={`slot ft-card ${p.stage === i ? "slot-now" : ""} ${p.stage > i ? "is-complete" : ""}`}
              >
                <span className="slot-role">{i === 0 ? "First" : "Then"}</span>
                <ActivityPicture
                  card={c}
                  size="min(34vw, 180px)"
                  className="slot-pic"
                />
                <strong className="slot-label">{c.label}</strong>
                {p.stage > i && (
                  <span className="tick" aria-label="done">
                    ✓
                  </span>
                )}
              </div>
            ))}
          </div>
          <button
            className="btn btn-primary btn-xl done-btn"
            onClick={p.onDone}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="ui-ic">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
            {p.stage === 0 ? "Done with First" : "Done with Then"}
          </button>
          <PupilSupportActions onRequest={support.request} />
        </div>
      )}
    </section>
  );
}
