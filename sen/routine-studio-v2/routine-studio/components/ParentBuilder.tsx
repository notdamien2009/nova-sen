import {useState} from 'react';
import {COPY} from '../lib/copy';
import type {StepCard,Routine,TemplateId,Theme} from '../lib/types';
import {STEP_LIBRARY} from '../lib/data';
import TemplatePicker from './TemplatePicker';
import StepList from './StepList';
import CardPalette from './CardPalette';
import type {StepActions} from './StepRow';
interface ParentBuilderProps extends StepActions {routine:Routine;onAdd:(c:StepCard)=>void;onTemplate:(id:TemplateId)=>void;onRun:()=>void;onUndo:()=>void;canUndo:boolean;theme:Theme;onTheme:(t:Theme)=>void;saveStatus:string}
export default function ParentBuilder({routine,onAdd,onTemplate,onRun,onUndo,canUndo,theme,onTheme,saveStatus,...actions}:ParentBuilderProps){
 const [query,setQuery]=useState('');
 const total=routine.steps.reduce((n,c)=>n+c.minutes,0);
 return <section className="builder"><div className="workspace-intro"><div><span className="eyebrow">{COPY.workspace}</span><h2>{COPY.planTitle}</h2><p>{COPY.planHint}</p></div><button className="primary launch" onClick={onRun}>{COPY.runRoutine} <span aria-hidden="true">→</span></button></div><TemplatePicker value={routine.templateId} onChange={onTemplate}/><div className="workspace-grid"><section className="panel schedule-panel"><div className="panel-head"><div><span className="eyebrow">{COPY.yourSchedule}</span><h2>{routine.title}</h2><p className="summary">{routine.steps.length} {COPY.stepsWord} · {total} {COPY.plannedMinutes}</p></div><button onClick={onUndo} disabled={!canUndo}>{COPY.undo}</button></div><StepList steps={routine.steps} {...actions}/><div className="save-note" role="status">{saveStatus}</div></section><aside className="panel library-panel"><span className="eyebrow">{COPY.library}</span><h2>{COPY.addActivities}</h2><p>{COPY.addCardHint}</p><input className="search" type="search" aria-label={COPY.searchCards} placeholder={COPY.searchCards} value={query} onChange={e=>setQuery(e.target.value)}/><CardPalette library={STEP_LIBRARY.filter(c=>c.label.toLowerCase().includes(query.trim().toLowerCase()))} addedIds={routine.steps.map(c=>c.id)} onAdd={onAdd}/><div className="appearance"><h3>{COPY.appearance}</h3><p>{COPY.appearanceHint}</p><div className="pills">{(['default','dark','high-contrast','low-sensory'] as const).map((t,i)=><button key={t} aria-pressed={theme===t} onClick={()=>onTheme(t)}>{[COPY.themeStandard,COPY.themeDark,COPY.themeContrast,COPY.themeLow][i]}</button>)}</div></div></aside></div></section>
}
