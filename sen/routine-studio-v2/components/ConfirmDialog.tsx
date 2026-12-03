"use client";
import { useEffect, useRef } from "react";

interface Props {
  title: string;
  body: string;
  confirm: string;
  alt?: string;
  onConfirm: () => void;
  onAlt?: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  title,
  body,
  confirm,
  alt,
  onConfirm,
  onAlt,
  onCancel,
}: Props) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    ref.current?.focus();
    const k = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onCancel]);
  return (
    <div className="dialog-backdrop" onClick={onCancel}>
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dlg-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="dlg-title">{title}</h2>
        <p>{body}</p>
        <div className="dialog-actions">
          <button ref={ref} className="btn btn-primary" onClick={onConfirm}>
            {confirm}
          </button>
          {alt && onAlt && (
            <button className="btn btn-soft" onClick={onAlt}>
              {alt}
            </button>
          )}
          <button className="btn btn-ghost" onClick={onCancel}>
            Keep editing
          </button>
        </div>
      </div>
    </div>
  );
}
