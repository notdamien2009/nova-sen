import type { TemplateId } from "../lib/types";
import { TEMPLATES, TEMPLATE_ICONS } from "../lib/data";
import Icon from "./Icon";

const TILE_CATEGORY: Record<string, string> = {
  morning: "morning",
  "after-school": "home",
  bedtime: "bedtime",
  leaving: "out",
};

export default function TemplatePicker({
  value,
  onPick,
}: {
  value: TemplateId;
  onPick: (id: Exclude<TemplateId, "custom">) => void;
}) {
  return (
    <div className="template-picker" role="group" aria-label="Choose a routine">
      {TEMPLATES.map((t) => (
        <button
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
