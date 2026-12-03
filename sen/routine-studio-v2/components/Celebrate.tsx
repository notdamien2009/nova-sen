export default function Celebrate({
  title,
  body,
  cta,
  onCta,
  secondary,
  onSecondary,
}: {
  title: string;
  body: string;
  cta: string;
  onCta: () => void;
  secondary?: string;
  onSecondary?: () => void;
}) {
  return (
    <div className="quiet-card celebrate">
      <div className="calm-stars" aria-hidden="true">
        <span>✦</span>
        <span>✦</span>
        <span>✦</span>
      </div>
      <h2>{title}</h2>
      <p>{body}</p>
      <button className="btn btn-primary btn-xl" onClick={onCta}>
        {cta}
      </button>
      {secondary && onSecondary && (
        <button className="btn btn-ghost" onClick={onSecondary}>
          {secondary}
        </button>
      )}
    </div>
  );
}
