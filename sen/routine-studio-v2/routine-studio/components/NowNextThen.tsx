import type {StepCard,Routine,TemplateId,ViewMode,NowNextThenSlots,FirstThenPair} from "../lib/types";
import NowNextCard from "./NowNextCard";interface NowNextThenProps{slots:NowNextThenSlots}export default function NowNextThen({slots}:NowNextThenProps){return <div className="slots">{(["now","next","then"] as const).map(role=><NowNextCard key={role} role={role} card={slots[role]}/>)}</div>;}
