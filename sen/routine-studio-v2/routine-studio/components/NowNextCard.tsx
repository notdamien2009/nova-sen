import ActivityPicture from "./ActivityPicture";
import {COPY} from "../lib/copy";
import type {StepCard,Routine,TemplateId,ViewMode,NowNextThenSlots,FirstThenPair} from "../lib/types";
interface NowNextCardProps{role:"now"|"next"|"then";card:StepCard|null}export default function NowNextCard({role,card}:NowNextCardProps){return <section className={`slot ${role}`}><div className="slot-role">{COPY[role]}</div>{card?<><ActivityPicture card={card}/><strong>{card.label}</strong></>:<em>{COPY.finishedAfterThis}</em>}</section>;}
