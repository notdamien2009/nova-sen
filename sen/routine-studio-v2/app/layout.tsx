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
    default: "Golden Steps Routines — free picture routines for children",
    template: "%s · Golden Steps Routines",
  },
  description:
    "Make a visual morning, after-school or bedtime routine in under a minute. Run it on your phone with Now / Next / Then and a calm timer, or print it in A4. Free, no sign-up, saved only on your device.",
  applicationName: "Golden Steps Routines",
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
    siteName: "Golden Steps Routines",
    title: "Golden Steps Routines — calmer mornings, one picture at a time",
    description:
      "Free picture routines for children. Build it in a minute, run it on your phone or print it for the fridge. No sign-up, no tracking.",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Golden Steps Routines — picture routines on a phone and a printed chart",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Golden Steps Routines — free picture routines for children",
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
const themeScript = "(function(){try{var M={cream:\"low-sensory\",white:\"default\",dark:\"dark\",contrast:\"high-contrast\"};function map(t){return M[t]||\"\"}function parse(raw){try{var s=JSON.parse(raw||\"null\");if(!s||s.version!==2||!Array.isArray(s.profiles))return\"\";var p=s.profiles.find(function(r){return r&&r.id===s.active});return p?map(p.theme):\"\"}catch(e){return\"\"}}var theme=\"\";try{var q=new URLSearchParams(location.search).get(\"nova-theme\");if(q&&M[q])theme=map(q)}catch(e){}if(!theme){for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf(\"nova-sen:family:v2\")===0){theme=parse(localStorage.getItem(k));if(theme)break}}}if(theme)document.documentElement.setAttribute(\"data-theme\",theme)}catch(e){}})();";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB" className={nunito.variable} suppressHydrationWarning>
      <head>
        <script src="/nova-recordings.js" />
        <script src="/nova-voice.js" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
