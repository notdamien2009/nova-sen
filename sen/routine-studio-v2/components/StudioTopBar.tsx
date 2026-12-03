import Link from "next/link";
import type { MouseEvent } from "react";
import type { ViewMode } from "../lib/types";
import Logo from "./Logo";

interface Props {
  mode: ViewMode;
  onMode: (m: ViewMode) => void;
  onPrint: (e: MouseEvent<HTMLAnchorElement>) => void;
}

const MODES: [ViewMode, string][] = [
  ["parent", "Build"],
  ["child", "Child mode"],
  ["first-then", "First / Then"],
];

export default function StudioTopBar({ mode, onMode, onPrint }: Props) {
  return (
    <header className="studio-top">
      <div className="studio-top-row">
        <Logo size={34} />
        <Link
          className="btn btn-ghost btn-sm print-btn"
          href="/print"
          onClick={onPrint}
        >
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            aria-hidden="true"
            className="ui-ic"
          >
            <path d="M7 9V4h10v5M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v6H7z" />
          </svg>
          Print
        </Link>
      </div>
      <div className="segmented" role="group" aria-label="Mode">
        {MODES.map(([m, label]) => (
          <button key={m} aria-pressed={mode === m} onClick={() => onMode(m)}>
            {label}
          </button>
        ))}
      </div>
    </header>
  );
}
