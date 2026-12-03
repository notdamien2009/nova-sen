import type { Routine, StepCard } from "../lib/types";
import ActivityPicture from "./ActivityPicture";
import { LogoMark } from "./Logo";

export type PrintLayout = "vertical" | "horizontal" | "cutouts" | "pair";

const USABLE = 240; // mm of A4 height left for steps after margins, title and footer

function sizing(layout: PrintLayout, n: number) {
  if (layout === "vertical") {
    const cols = n > 8 ? 2 : 1;
    const rows = Math.max(1, Math.ceil(n / cols));
    const row = Math.min(USABLE / rows, 62);
    return {
      cols,
      row,
      ic: Math.min(row - 5, cols === 2 ? 40 : 54),
      font: Math.min(30, Math.max(17, row * (cols === 2 ? 0.42 : 0.55))),
    };
  }
  if (layout === "horizontal") {
    const cols = n <= 3 ? Math.max(1, n) : n <= 9 ? 3 : 4;
    const rows = Math.max(1, Math.ceil(n / cols));
    const row = Math.min(USABLE / rows, 100);
    const ic = Math.min(row - 26, 182 / cols - 12, 72);
    return { cols, row, ic, font: Math.min(24, Math.max(14, ic * 0.36)) };
  }
  if (layout === "cutouts") return { cols: 2, row: 80, ic: 54, font: 20 };
  return { cols: 2, row: 200, ic: 78, font: 30 };
}

export default function PrintableSchedule({
  routine,
  layout = "vertical",
}: {
  routine: Routine;
  layout?: PrintLayout;
}) {
  const steps: StepCard[] =
    layout === "pair" ? routine.steps.slice(0, 2) : routine.steps;
  const s = sizing(layout, steps.length);
  const style = {
    "--cols": s.cols,
    "--row": `${s.row}mm`,
    "--ic": `${s.ic}mm`,
    "--fs": `${s.font}pt`,
  } as React.CSSProperties;
  return (
    <article className={`sheet sheet-${layout}`} style={style}>
      <header className="sheet-head">
        <h2>{layout === "pair" ? "First, then" : routine.title}</h2>
      </header>
      {steps.length === 0 ? (
        <p className="sheet-empty">This routine has no steps yet.</p>
      ) : (
        <div className="sheet-steps">
          {steps.map((c, i) => (
            <div className="sheet-step" key={c.id}>
              {layout === "pair" ? (
                <span className="sheet-role">{i === 0 ? "First" : "Then"}</span>
              ) : layout !== "cutouts" ? (
                <span className="sheet-num">{i + 1}</span>
              ) : null}
              <ActivityPicture
                card={c}
                size="var(--ic)"
                className="sheet-pic"
              />
              <span className="sheet-label">{c.label}</span>
              {layout === "vertical" && (
                <span className="sheet-tick" aria-hidden="true" />
              )}
            </div>
          ))}
        </div>
      )}
      <footer className="sheet-foot">
        <LogoMark size={14} /> Made with Golden Steps Routines
      </footer>
    </article>
  );
}
