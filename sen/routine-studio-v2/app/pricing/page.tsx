import type { Metadata } from "next";
import Link from "next/link";
import SiteNav from "../../components/SiteNav";
import SiteFooter from "../../components/SiteFooter";
import Waitlist from "../../components/Waitlist";
import {
  PAYMENTS_ENABLED,
  PRICES,
  STRIPE_MONTHLY_LINK,
  STRIPE_YEARLY_LINK,
} from "../../lib/config";

export const metadata: Metadata = {
  title: "Pricing",
  description: `Golden Steps Routines is free for every family. The Family plan (${PRICES.monthly} a month or ${PRICES.yearly} a year) is coming soon.`,
  alternates: { canonical: "/pricing" },
};

const FREE = [
  "Every picture in the library",
  "Child mode with Now / Next / Then",
  "First / Then board",
  "Calm timer and Calm Reset",
  "Four A4 print layouts",
  "Your own photos and cards",
  "Several routines and family members",
  "Share links",
  "Light, dark, high-contrast and low-sensory displays",
];
const FAMILY = [
  "Everything in Free",
  "Sync routines between your phones and tablets",
  "Share a live routine with a partner, grandparent or school",
  "Back up photos so they are never lost",
  "Extra picture packs: school day, holidays, appointments",
  "Premium printables: reward charts and weekly planners",
  "Help us keep the free version free",
];

export default function Pricing() {
  return (
    <>
      <SiteNav current="pricing" />
      <main id="main" className="page wrap">
        <header className="page-head center">
          <span className="eyebrow">Pricing</span>
          <h1>Free for every family</h1>
          <p className="lead">
            The whole studio is free with no trial and no ads. The Family plan
            will add syncing and extras for families who want them.
          </p>
        </header>
        <div className="plans">
          <article className="plan">
            <h2>Free</h2>
            <div className="price">
              £0 <small>forever</small>
            </div>
            <ul className="ticks">
              {FREE.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <Link href="/studio" className="btn btn-primary btn-lg">
              Open the studio
            </Link>
          </article>
          <article className="plan plan-family">
            <h2>
              Family <span className="soon">Coming soon</span>
            </h2>
            <div className="price">
              {PRICES.monthly} <small>a month</small>
            </div>
            <p className="muted">
              or {PRICES.yearly} a year — that’s about £2.42 a month
            </p>
            <ul className="ticks">
              {FAMILY.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            {PAYMENTS_ENABLED ? (
              <div className="btn-row">
                <a
                  href={STRIPE_MONTHLY_LINK}
                  className="btn btn-primary btn-lg"
                >
                  {PRICES.monthly} monthly
                </a>
                {STRIPE_YEARLY_LINK && (
                  <a href={STRIPE_YEARLY_LINK} className="btn btn-soft btn-lg">
                    {PRICES.yearly} yearly
                  </a>
                )}
              </div>
            ) : (
              <>
                <button className="btn btn-soft btn-lg" disabled>
                  Coming soon
                </button>
                <Waitlist compact />
              </>
            )}
          </article>
        </div>
        <section className="faq narrow" aria-label="Pricing questions">
          <details>
            <summary>Will the free version stay free?</summary>
            <p>
              Yes. Everything that is free today stays free. The Family plan
              adds extras on top; it does not take anything away.
            </p>
          </details>
          <details>
            <summary>Do schools and nurseries pay?</summary>
            <p>
              Not at the moment — teachers are welcome to use the free studio
              and print as much as they like. A classroom plan may come later.
            </p>
          </details>
          <details>
            <summary>Will I be able to cancel?</summary>
            <p>
              When the Family plan launches you will be able to cancel at any
              time, and your routines will stay on your device.
            </p>
          </details>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
