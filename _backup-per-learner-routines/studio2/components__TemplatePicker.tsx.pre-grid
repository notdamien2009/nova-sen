import type { RoutineLibrary, TemplateId } from "../lib/types";
import { TEMPLATES, TEMPLATE_ICONS } from "../lib/data";
import Icon from "./Icon";

const TILE_CATEGORY: Record<string, string> = {
  morning: "morning",
  "after-school": "home",
  bedtime: "bedtime",
  leaving: "out",
  "school-arrival": "school-arrival",
  "school-any-lesson": "school-learning",
  "school-maths": "school-learning",
  "school-pe": "school-pe",
  "school-lunch": "school-lunch",
  "school-room-change": "school-travel",
  "school-break": "calm",
  "school-home-time": "school-travel",
};

export default function TemplatePicker({
  library,
  value,
  onPick,
}: {
  library: RoutineLibrary;
  value: TemplateId;
  onPick: (id: Exclude<TemplateId, "custom">) => void;
}) {
  return (
    <div className="template-picker" role="group" aria-label="Choose a routine">
      {TEMPLATES.filter((t) => t.library === library).map((t) => (
        <button
          type="button"
          key={t.id}
          className="template-tile"
          aria-pressed={value === t.id}
          aria-label={t.title}
          onClick={() => onPick(t.id)}
        >
          <Icon
            name={TEMPLATE_ICONS[t.id]}
            category={TILE_CATEGORY[t.id]}
            size={44}
          />
          <span>{t.shortTitle}</span>
        </button>
      ))}
    </div>
  );
}
