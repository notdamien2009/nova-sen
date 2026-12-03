import type {StepCard} from '../lib/types';
export default function ActivityPicture({card}:{card:StepCard}){return card.photoDataUrl?<img className="activity-photo" src={card.photoDataUrl} alt=""/>:<span className="emoji activity-symbol" aria-hidden="true">{card.emoji}</span>}
