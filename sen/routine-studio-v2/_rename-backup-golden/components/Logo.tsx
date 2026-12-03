import Link from "next/link";

export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <svg
      className="logo-mark"
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
    >
      <rect width="48" height="48" rx="14" fill="#4F5BD5" />
      <rect x="4" y="4" width="40" height="40" rx="11" fill="#5B67E0" />
      <circle cx="14.5" cy="15" r="3.6" fill="#FFC64D" />
      <rect x="21" y="11.5" width="17" height="7" rx="3.5" fill="#fff" />
      <circle cx="14.5" cy="24" r="3.6" fill="#fff" />
      <rect
        x="21"
        y="20.5"
        width="13"
        height="7"
        rx="3.5"
        fill="#fff"
        opacity=".85"
      />
      <circle cx="14.5" cy="33" r="3.6" fill="#fff" opacity=".55" />
      <rect
        x="21"
        y="29.5"
        width="9"
        height="7"
        rx="3.5"
        fill="#fff"
        opacity=".55"
      />
      <path
        d="M12.8 15l1.2 1.2 2.3-2.4"
        stroke="#4F5BD5"
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Logo({
  href = "/",
  size = 38,
}: {
  href?: string;
  size?: number;
}) {
  return (
    <Link href={href} className="logo" aria-label="Ready Steady Routines home">
      <LogoMark size={size} />
      <span className="wordmark">
        Ready Steady<span>Routines</span>
      </span>
    </Link>
  );
}
