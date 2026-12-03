import {COPY} from "../lib/copy";
import type {StepCard,Routine,TemplateId,ViewMode,NowNextThenSlots,FirstThenPair} from "../lib/types";
import StepRow,{type StepActions} from "./StepRow";interface StepListProps extends StepActions{steps:StepCard[]}export default function StepList({steps,...actions}:StepListProps){return steps.length?<ol className="step-list">{steps.map((step,index)=><StepRow key={step.id} step={step} index={index} isFirst={index===0} isLast={index===steps.length-1} {...actions}/>)}</ol>:<p>{COPY.emptyStepsList}</p>;}
