import { MINUTES } from "../lib/routine";

export default function MinutesSelect({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (m: number) => void;
  label: string;
}) {
  return (
    <label className="minutes-select">
      <span>Timer</span>
      <select
        aria-label={`Timer minutes for ${label}`}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      >
        {!MINUTES.includes(value) && <option value={value}>{value} min</option>}
        {MINUTES.map((m) => (
          <option key={m} value={m}>
            {m ? `${m} min` : "No timer"}
          </option>
        ))}
      </select>
    </label>
  );
}
