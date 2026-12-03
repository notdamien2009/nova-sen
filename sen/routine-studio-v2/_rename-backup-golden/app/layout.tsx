import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Nunito } from "next/font/google";
import { SITE_URL } from "../lib/config";
import "./globals.css";

const nunito = Nunito({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-nunito",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Ready Steady Routines — free picture routines for children",
    template: "%s · Ready Steady Routines",
  },
  description:
    "Make a visual morning, after-school or bedtime routine in under a minute. Run it on your phone with Now / Next / Then and a calm timer, or print it in A4. Free, no sign-up, saved only on your device.",
  applicationName: "Ready Steady Routines",
  keywords: [
    "visual routine",
    "visual timetable",
    "now next then",
    "first then board",
    "SEND",
    "autism",
    "ADHD",
    "morning routine chart",
    "bedtime routine chart",
    "printable routine",
  ],
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    locale: "en_GB",
    siteName: "Ready Steady Routines",
    title: "Ready Steady Routines — calmer mornings, one picture at a time",
    description:
      "Free picture routines for children. Build it in a minute, run it on your phone or print it for the fridge. No sign-up, no tracking.",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Ready Steady Routines — picture routines on a phone and a printed chart",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ready Steady Routines — free picture routines for children",
    description:
      "Build a visual routine in a minute. Run it on your phone or print it. No sign-up, no tracking.",
    images: ["/og.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#F6F7FC",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Applies the saved display theme before first paint to avoid a flash.
const themeScript = `try{var s=JSON.parse(localStorage.getItem("routine-studio:v1:state")||"null");var t=s&&s.theme;if(t&&t!=="default"){document.documentElement.dataset.theme=t;var c={dark:"#111726","high-contrast":"#FFFFFF","low-sensory":"#F6F1E8"}[t];if(c){var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",c)}}}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB" className={nunito.variable} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
