"use client";
import Link from "next/link";
import { useId, useState } from "react";

export function LogoMark({ size = 40 }: { size?: number }) {
  const uid = useId().replace(/:/g, "");
  const bg = `${uid}-bg`;
  const steps = `${uid}-steps`;
  const sun = `${uid}-sun`;
  const clip = `${uid}-clip`;
  return (
    <svg
      className="logo-mark"
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={bg}
          x1="10"
          y1="0"
          x2="40"
          y2="48"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#7380F0" />
          <stop offset="55%" stopColor="#4F5BD5" />
          <stop offset="100%" stopColor="#3A43B8" />
        </linearGradient>
        <linearGradient
          id={steps}
          x1="8"
          y1="14"
          x2="36"
          y2="42"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFE7A0" />
          <stop offset="42%" stopColor="#F5C14A" />
          <stop offset="100%" stopColor="#C47C0E" />
        </linearGradient>
        <linearGradient
          id={sun}
          x1="30"
          y1="4"
          x2="40"
          y2="16"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFFDF4" />
          <stop offset="100%" stopColor="#FFD056" />
        </linearGradient>
        <clipPath id={clip}>
          <rect width="48" height="48" rx="14" />
        </clipPath>
      </defs>
      <rect width="48" height="48" rx="14" fill={`url(#${bg})`} />
      <rect
        x="3.75"
        y="3.75"
        width="40.5"
        height="40.5"
        rx="11.5"
        fill="none"
        stroke="#fff"
        strokeOpacity=".18"
        strokeWidth="1"
      />
      <g clipPath={`url(#${clip})`}>
        <path
          fill="#2A3290"
          fillOpacity=".28"
          d="M 9.2 39.6 H 39.6 A 4 3 0 0 1 39.6 42.4 H 9.2 A 4 3 0 0 1 9.2 39.6 Z"
        />
        <path
          fill={`url(#${steps})`}
          d="M 10.15 41.25 L 37.85 41.25 A 3.4 3.4 0 0 0 41.25 37.85 L 41.25 17.4 A 3.4 3.4 0 0 0 37.85 14 L 32 14 A 2.15 2.15 0 0 0 29.85 16.15 L 29.85 20.1 A 2.15 2.15 0 0 1 27.7 22.25 L 20.4 22.25 A 2.15 2.15 0 0 0 18.25 24.4 L 18.25 28.35 A 2.15 2.15 0 0 1 16.1 30.5 L 10.15 30.5 A 3.4 3.4 0 0 0 6.75 33.9 L 6.75 37.85 A 3.4 3.4 0 0 0 10.15 41.25 Z"
        />
        <path
          fill="none"
          stroke="#FFF6C8"
          strokeOpacity=".85"
          strokeWidth="1.7"
          strokeLinecap="round"
          d="M 32.3 14.85 H 37.6"
        />
        <path
          fill="none"
          stroke="#FFF6C8"
          strokeOpacity=".7"
          strokeWidth="1.7"
          strokeLinecap="round"
          d="M 20.6 23.1 H 27.5"
        />
        <path
          fill="none"
          stroke="#FFF6C8"
          strokeOpacity=".55"
          strokeWidth="1.7"
          strokeLinecap="round"
          d="M 10.3 31.35 H 16"
        />
        <g transform="translate(35.2 9.55)">
          <g fill={`url(#${sun})`}>
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <rect
                key={deg}
                x="-0.7"
                y="-6.05"
                width="1.4"
                height="2.55"
                rx="0.7"
                transform={`rotate(${deg})`}
              />
            ))}
          </g>
          <circle r="3.35" fill={`url(#${sun})`} />
          <circle cx="-0.85" cy="-0.95" r="1.1" fill="#fff" fillOpacity=".65" />
        </g>
      </g>
    </svg>
  );
}

/** The approved Golden Steps logo (public/art, shared with the main site). If that file is missing (for example Studio opened on its own port) the drawn mark below is used instead. */
function BrandMark({ size }: { size: number }) {
  const [bad, setBad] = useState(false);
  if (bad) return <LogoMark size={size} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="logo-mark logo-art"
      src="/art/golden-steps-128.png"
      srcSet="/art/golden-steps-128.png 1x, /art/golden-steps-512.png 4x"
      width={size}
      height={size}
      alt=""
      onError={() => setBad(true)}
    />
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
    <Link href={href} className="logo">
      <BrandMark size={size} />
      <span className="wordmark">
        <span className="gold">Golden Steps</span>
        <span>Routines</span>
      </span>
    </Link>
  );
}
