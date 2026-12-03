export default function Toast({
  message,
  action,
  onAction,
}: {
  message: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div className="toast" role="status">
      <span>{message}</span>
      {action && onAction && (
        <button className="toast-btn" onClick={onAction}>
          {action}
        </button>
      )}
    </div>
  );
}
