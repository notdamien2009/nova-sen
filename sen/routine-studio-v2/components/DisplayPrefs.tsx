import type { Theme } from "../lib/types";

const THEMES: [Theme, string, string][] = [
  ["default", "Light", "Calm and bright"],
  ["dark", "Dark", "Easy in the evening"],
  ["high-contrast", "High contrast", "Black on white"],
  ["low-sensory", "Low sensory", "Soft, still, no motion"],
];

export default function DisplayPrefs({
  theme,
  onTheme,
  shared,
}: {
  theme: Theme;
  onTheme: (t: Theme) => void;
  shared?: boolean;
}) {
  return (
    <section className="panel" aria-labelledby="display-title">
      <span className="eyebrow">Display</span>
      <h2 id="display-title">How it looks</h2>
      <p className="muted small">
        {shared ? "Using this learner’s shared display settings." : "Applies to the builder, Child mode and First / Then on this device."}
      </p>
      <p><a href="/settings">Change shared display settings</a></p>
      {!shared && <div className="theme-grid">
        {THEMES.map(([t, name, hint]) => (
          <button
            key={t}
            className={`theme-opt theme-${t}`}
            aria-pressed={theme === t}
            onClick={() => onTheme(t)}
          >
            <span className="swatch" aria-hidden="true" />
            <span>
              <strong>{name}</strong>
              <small>{hint}</small>
            </span>
          </button>
        ))}
      </div>}
    </section>
  );
}
