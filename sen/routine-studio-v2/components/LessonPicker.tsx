"use client";
import { useEffect, useState } from "react";
import type { StepCard } from "../lib/types";
import { MARKERS, PACK_LIST, markerStep, packStep } from "../lib/week";
import { useArmable } from "./armable";
import ActivityPicture from "./ActivityPicture";
import { loadCatalogue, type Catalogue } from "../lib/catalogue";

/** Which lesson subject each automatic pill needs. Fun Pack, Spelling and Times Tables are always offered. */
const NEEDS_SUBJECT: Record<string, string> = {
  maths: "Maths",
  english: "English",
  science: "Science",
  geography: "Geography",
  history: "History",
  sen: "Everyday skills",
};

/**
 * Lesson pills: one draggable pill per subject. Nothing to choose inside it: on the day it shows the next lesson in order
 * that has not been finished yet. Drag it into the week, or tap it and pick a day and slot (keyboard works too).
 */
export default function LessonPicker({
  addedIds,
  onAdd,
}: {
  addedIds: string[];
  onAdd?: (c: StepCard) => void;
}) {
  const arm = useArmable();
  const [catalogue, setCatalogue] = useState<Catalogue | null>(null);
  useEffect(() => {
    let live = true;
    // The pills do not need the lesson list to work. It is only used to hide a subject that has no lessons yet.
    loadCatalogue().then((c) => live && setCatalogue(c)).catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  const counts = new Map((catalogue?.subjects ?? []).map((s) => [s.id, s.count]));
  const known = counts.size > 0;
  const packs = PACK_LIST.filter((p) => {
    const need = NEEDS_SUBJECT[p.id];
    return !need || !known || (counts.get(need) ?? 0) > 0;
  });

  const pill = (step: StepCard, hint: string, key: string) => {
    const added = addedIds.includes(step.id);
    return (
      <button
        type="button"
        key={key}
        className="lp-pill"
        disabled={added}
        {...arm(() => ({ kind: "steps", label: step.label, steps: [step] }), onAdd ? () => onAdd(step) : undefined)}
        aria-label={added ? `${step.label} (already on this day)` : `${step.label}. ${hint}. Drag it into the week, or tap to choose a day and slot`}
      >
        <ActivityPicture card={step} size={32} />
        <span className="lp-text">
          <span className="lp-name">{step.label}</span>
          <small className="lp-hint">{added ? "On this day" : hint}</small>
        </span>
      </button>
    );
  };

  return (
    <section className="panel lesson-picker" aria-labelledby="lesson-title">
      <div className="panel-head">
        <div>
          <span className="eyebrow">Lessons</span>
          <h2 id="lesson-title">Lesson pills</h2>
        </div>
      </div>
      <p className="muted small lesson-hint">Drag a pill into the week. It always shows the next lesson in order that has not been finished yet.</p>
      <div className="lp-list" role="group" aria-label="Lesson pills">
        {packs.map((p) => pill(packStep(p.id), p.hint, p.id))}
      </div>
      <h3 className="picker-label lesson-group">Block headings</h3>
      <p className="muted small lesson-hint">Put one before a group of steps so the day reads clearly.</p>
      <div className="lp-list" role="group" aria-label="Block headings">
        {MARKERS.map((m) => pill(markerStep(m.id), "Heading for a group of steps", m.id))}
      </div>
    </section>
  );
}
