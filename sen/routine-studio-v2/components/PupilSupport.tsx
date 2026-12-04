"use client";
import { useEffect, useRef, useState } from "react";

export const PUPIL_SUPPORT = {
  help: {
    button: "I need help",
    title: "I need help",
    detail: "Show this to a grown-up. This step can wait while you get help.",
    icon: <><circle cx="12" cy="12" r="9" /><path d="M9 9a3 3 0 1 1 4 2.8c-1 .4-1 1.2-1 2.2m0 3h.01" /></>,
  },
  time: {
    button: "More time",
    title: "I need more time",
    detail: "There’s no rush. This step will wait until you’re ready.",
    icon: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  },
  later: {
    button: "Not now",
    title: "Not now",
    detail: "You can stop here. This step hasn’t been marked done.",
    icon: <><circle cx="12" cy="12" r="9" /><path d="M10 9v6m4-6v6" /></>,
  },
};

type SupportChoice = keyof typeof PUPIL_SUPPORT;

export function usePupilSupport() {
  const [choice, setChoice] = useState<SupportChoice | null>(null);
  const origin = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (choice === null && origin.current) {
      origin.current.focus();
      origin.current = null;
    }
  }, [choice]);

  return {
    choice,
    request: (next: SupportChoice, button: HTMLButtonElement) => {
      origin.current = button;
      setChoice(next);
    },
    resume: () => setChoice(null),
  };
}

export function PupilSupportActions({
  onRequest,
  showTimer,
  onTimerToggle,
}: {
  onRequest: (choice: SupportChoice, button: HTMLButtonElement) => void;
  showTimer?: boolean;
  onTimerToggle?: () => void;
}) {
  return (
    <>
      <div className="pupil-support-actions" role="group" aria-label="What do you need?">
        {(Object.keys(PUPIL_SUPPORT) as SupportChoice[]).map((choice) => (
          <button
            type="button"
            key={choice}
            className="btn btn-soft"
            onClick={(event) => onRequest(choice, event.currentTarget)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="ui-ic">
              {PUPIL_SUPPORT[choice].icon}
            </svg>
            {PUPIL_SUPPORT[choice].button}
          </button>
        ))}
      </div>
      {onTimerToggle && (
        <button type="button" className="pupil-timer-toggle" onClick={onTimerToggle}>
          {showTimer ? "Hide timer" : "Show timer"}
        </button>
      )}
    </>
  );
}

export function PupilSupportPanel({
  choice,
  onResume,
}: {
  choice: SupportChoice;
  onResume: () => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const message = PUPIL_SUPPORT[choice];

  useEffect(() => {
    heading.current?.focus();
  }, [choice]);

  return (
    <section className="quiet-card pupil-support-panel">
      <svg viewBox="0 0 24 24" aria-hidden="true" className="ui-ic pupil-support-symbol">
        {message.icon}
      </svg>
      <h2 tabIndex={-1} ref={heading}>{message.title}</h2>
      <p>{message.detail}</p>
      <button type="button" className="btn btn-primary btn-xl" onClick={onResume}>
        Back to this step
      </button>
    </section>
  );
}
