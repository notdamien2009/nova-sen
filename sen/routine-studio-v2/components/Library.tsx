"use client";
import { useMemo, useState } from "react";
import type { RoutineLibrary, StepCard } from "../lib/types";
import {
  CATEGORIES,
  POPULAR_IDS,
  SCHOOL_POPULAR_IDS,
  libraryCards,
  STEP_LIBRARY,
  categoryFor,
  iconFor,
} from "../lib/data";
import Icon from "./Icon";
import { useArmable } from "./armable";

interface Props {
  library: RoutineLibrary;
  addedIds: string[];
  custom: StepCard[];
  onAdd?: (c: StepCard) => void;
}

function Card({
  c,
  added,
  onAdd,
}: {
  c: StepCard;
  added: boolean;
  onAdd?: (c: StepCard) => void;
}) {
  const arm = useArmable();
  return (
    <button
      className="lib-card"
      disabled={added}
      {...arm(() => ({ kind: "steps", label: c.label, steps: [c] }), onAdd ? () => onAdd(c) : undefined)}
      aria-label={added ? `${c.label} (already in routine)` : `Add ${c.label}`}
    >
      <Icon name={iconFor(c)} category={categoryFor(c)} size={46} />
      <span className="lib-label">{c.label}</span>
      <span className="lib-action" aria-hidden="true">
        {added ? "✓" : "+"}
      </span>
    </button>
  );
}

export default function Library({ library, addedIds, custom, onAdd }: Props) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const all = useMemo(() => [...custom, ...STEP_LIBRARY], [custom]);
  const results = q ? all.filter((c) => c.label.toLowerCase().includes(q)) : [];
  const visible = useMemo(() => libraryCards(library), [library]);
  const popularIds = library === "school" ? SCHOOL_POPULAR_IDS : POPULAR_IDS;
  const popular = popularIds.flatMap((id) => visible.filter((c) => c.id === id));
  const grid = (cards: StepCard[]) => (
    <div className="lib-grid">
      {cards.map((c) => (
        <Card key={c.id} c={c} added={addedIds.includes(c.id)} onAdd={onAdd} />
      ))}
    </div>
  );
  return (
    <section className="panel library" aria-labelledby="lib-title">
      <div className="panel-head">
        <div>
          <span className="eyebrow">Picture library</span>
          <h2 id="lib-title">Add a step</h2>
        </div>
        <span className="count-pill">
          {(q ? results.length : visible.length + custom.length)} pictures
        </span>
      </div>
      <div className="search-wrap">
        <svg viewBox="0 0 24 24" aria-hidden="true" className="ui-ic">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-4-4" />
        </svg>
        <input
          className="search"
          type="search"
          placeholder="Search Home and School pictures"
          aria-label="Search pictures"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      {q ? (
        results.length ? (
          grid(results)
        ) : (
          <p className="muted small">
            No pictures match “{query}”. Try another word, or make your own card
            under “More tools”.
          </p>
        )
      ) : (
        <>
          <h3 className="lib-heading">{library === "school" ? "Popular for school" : "Popular at home"}</h3>
          {grid(popular)}
          {custom.length > 0 && (
            <details className="lib-cat" open>
              <summary>
                My cards <span>{custom.length}</span>
              </summary>
              {grid(custom)}
            </details>
          )}
          {CATEGORIES.map((cat) => {
            const cards = visible.filter((c) => c.category === cat.id);
            if (!cards.length) return null;
            return (
              <details key={cat.id} className="lib-cat">
                <summary>
                  <Icon name={cards[0].icon} category={cat.id} size={28} />
                  {cat.label} <span>{cards.length}</span>
                </summary>
                {grid(cards)}
              </details>
            );
          })}
        </>
      )}
    </section>
  );
}
