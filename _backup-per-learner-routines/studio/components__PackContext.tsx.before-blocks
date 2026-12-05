"use client";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { StepCard } from "../lib/types";
import { accountRoutines, loadCatalogue, readLevels, type Catalogue } from "../lib/catalogue";
import { artFor, lessonHref, refFromRecord, subjectLook, type CatalogueLesson } from "../lib/week";

export type Resolved = {
  record: CatalogueLesson | null;
  index: number;
  total: number;
  pinned: boolean;
  packId: string;
  empty?: boolean;
  finished?: boolean;
} | null;
export type StepView = { title: string; sub: string; href: string | null; art: string | null; pack: boolean; ready: boolean };

type Ctx = { catalogue: Catalogue | null };
const PackCtx = createContext<Ctx>({ catalogue: null });

/** Loads the shared lesson list once so every part of the Studio can show "Lesson 4 of 50" for pack steps. */
export function PackProvider({ children }: { children: ReactNode }) {
  const [catalogue, setCatalogue] = useState<Catalogue | null>(null);
  useEffect(() => {
    let live = true;
    loadCatalogue().then((c) => live && setCatalogue(c)).catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  const value = useMemo(() => ({ catalogue }), [catalogue]);
  return <PackCtx.Provider value={value}>{children}</PackCtx.Provider>;
}

/** What a step should show today. `siblings` = the other steps of the day (lessons pinned there are skipped by packs). */
export function usePackView() {
  const { catalogue } = useContext(PackCtx);
  return useMemo(() => {
    const routines = accountRoutines();
    const done = catalogue ? routines?.doneIds?.() ?? [] : [];
    const levels = readLevels();
    return (step: StepCard, siblings: StepCard[] = []): StepView => {
      const art = artFor(step);
      const plain: StepView = {
        title: step.label,
        sub: step.lesson ? subjectLook(step.lesson.subject).label : step.pack ? "Next lesson in order" : "",
        href: step.lesson ? lessonHref(step.lesson) : null,
        art,
        pack: !!step.pack,
        ready: false,
      };
      if ((!step.lesson && !step.pack) || !catalogue || !routines?.resolve) return plain;
      const skip = siblings.filter((s) => s.lesson && s.id !== step.id).map((s) => s.lesson!.id);
      const res = routines.resolve(step, { records: catalogue.lessons, done, skip, levels }) as Resolved;
      if (!res) return plain;
      const rec = res.record;
      if (rec) {
        return {
          title: rec.title,
          sub: `${subjectLook(rec.subject).label} · Lesson ${res.index} of ${res.total}`,
          href: rec.link || lessonHref(refFromRecord(rec)),
          art,
          pack: !!step.pack,
          ready: true,
        };
      }
      return { ...plain, sub: res.finished ? "All lessons finished" : "Lessons coming soon", ready: true };
    };
  }, [catalogue]);
}