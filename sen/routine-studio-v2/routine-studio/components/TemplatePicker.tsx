import {COPY} from "../lib/copy";
import type {StepCard,Routine,TemplateId,ViewMode,NowNextThenSlots,FirstThenPair} from "../lib/types";
import {TEMPLATES} from "../lib/data";interface TemplatePickerProps{value:TemplateId;onChange:(id:TemplateId)=>void}export default function TemplatePicker({value,onChange}:TemplatePickerProps){return <fieldset><legend>{COPY.templatesLegend}</legend><div className="pills">{TEMPLATES.map(t=><button key={t.id} aria-label={t.title} aria-pressed={value===t.id} onClick={()=>onChange(t.id)}>{t.shortTitle}</button>)}</div></fieldset>;}
