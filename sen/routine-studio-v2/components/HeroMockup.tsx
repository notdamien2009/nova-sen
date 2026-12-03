import Icon from "./Icon";

/** The phone + printed chart illustration used on the landing page and the share image. */
export default function HeroMockup() {
  const chart: [string, string, string][] = [
    ["wake", "morning", "Wake up"],
    ["dress", "care", "Get dressed"],
    ["breakfast", "food", "Breakfast"],
    ["teeth", "care", "Brush teeth"],
    ["shoes", "out", "Shoes and coat"],
  ];
  return (
    <div className="mockup" aria-hidden="true">
      <div className="mock-paper">
        <div className="mock-paper-title">Morning routine</div>
        {chart.map(([icon, cat, label], i) => (
          <div className="mock-paper-row" key={icon}>
            <span className="mock-num">{i + 1}</span>
            <Icon name={icon} category={cat} size={34} />
            <span>{label}</span>
            <span className={`mock-tick ${i < 2 ? "is-ticked" : ""}`} />
          </div>
        ))}
      </div>
      <div className="mock-phone">
        <div className="mock-notch" />
        <div className="mock-screen">
          <div className="mock-dots">
            <span className="d" />
            <span className="d" />
            <span className="d" />
            <span className="n" />
            <span />
            <span />
          </div>
          <div className="mock-now">
            <small>NOW</small>
            <Icon name="teeth" category="care" size={92} />
            <strong>Brush teeth</strong>
          </div>
          <div className="mock-row">
            <div>
              <small>NEXT</small>
              <Icon name="shoes" category="out" size={40} />
              <b>Shoes</b>
            </div>
            <div>
              <small>THEN</small>
              <Icon name="leave" category="out" size={40} />
              <b>Leave</b>
            </div>
          </div>
          <div className="mock-track">
            <i />
          </div>
          <div className="mock-done">✓ Done</div>
        </div>
      </div>
      <div className="mock-chip chip-a">
        <Icon name="sun" category="morning" size={26} /> No sign-up
      </div>
      <div className="mock-chip chip-b">
        <Icon name="heart" category="changes" size={26} /> Calm timer
      </div>
    </div>
  );
}
