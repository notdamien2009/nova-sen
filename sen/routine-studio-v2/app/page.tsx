import type { Metadata } from "next";
import Link from "next/link";
import SiteNav from "../components/SiteNav";
import SiteFooter from "../components/SiteFooter";
import HeroMockup from "../components/HeroMockup";
import HashRedirect from "../components/HashRedirect";
import Icon from "../components/Icon";
import { PRICES } from "../lib/config";
import { STEP_LIBRARY } from "../lib/data";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const AUDIENCES: [string, string, string, string][] = [
  [
    "people",
    "home",
    "Busy families",
    "Stop repeating “shoes on” ten times. The picture does the reminding, so mornings feel less like a battle.",
  ],
  [
    "smile",
    "calm",
    "Children who like to know what’s next",
    "Many autistic children, children with ADHD and anxious children feel calmer when the day is predictable and visual.",
  ],
  [
    "extra-go-to-school",
    "out",
    "Teachers, TAs and childminders",
    "Print a classroom or nursery routine in seconds — a list, a strip, cut-out cards or a First / Then board.",
  ],
];

const STEPS: [string, string, string, string][] = [
  [
    "wake",
    "morning",
    "Pick a routine",
    "Start from Morning, After school, Bedtime or Leaving the house — or a blank page.",
  ],
  [
    "extra-choose-an-activity",
    "calm",
    "Make it yours",
    `Tap from ${STEP_LIBRARY.length} friendly pictures, reorder steps, set gentle timers, add your own photos.`,
  ],
  [
    "star",
    "mine",
    "Run it or print it",
    "Hand over the phone for Child mode with a big Done button, or print a chart for the fridge.",
  ],
];

const FEATURES: [string, string, string, string][] = [
  [
    "extra-take-a-break",
    "calm",
    "Now, Next, Then",
    "One step at a time, with what’s coming next always in view.",
  ],
  [
    "extra-choose-an-alternative",
    "changes",
    "First / Then board",
    "Two big cards for tricky moments: first this, then that.",
  ],
  [
    "extra-wait",
    "out",
    "A calm timer",
    "A soft filling bar. No numbers, no alarms, and it never rushes your child on.",
  ],
  [
    "extra-sit-quietly",
    "calm",
    "Calm Reset",
    "A pause button that keeps their place. Nothing is lost.",
  ],
  [
    "extra-take-notes",
    "grownup",
    "Prints beautifully",
    "Four A4 layouts with big pictures that fill the page.",
  ],
  [
    "extra-put-on-glasses",
    "care",
    "Gentle on the senses",
    "Light, dark, high contrast and a low-sensory mode with no motion.",
  ],
  [
    "extra-art",
    "learning",
    "Your own photos",
    "Swap any picture for a photo of their real toothbrush or school.",
  ],
  [
    "phone",
    "grownup",
    "Any device",
    "Phone, tablet or computer. Nothing to install, no app store.",
  ],
];

const FAQ: [string, string][] = [
  [
    "Is it really free?",
    "Yes. Everything you see in the studio today is free to use, with no trial and no ads. A paid Family plan with extras is planned for later, and the free version will stay free.",
  ],
  [
    "Do I need an account?",
    "No. Open the studio and start. There is no sign-up, no email and no password.",
  ],
  [
    "Where are my routines saved?",
    "Only in the browser on the device you are using. Nothing is sent to us. If you clear your browser data, your routines are deleted too — print them or copy a share link to keep a backup.",
  ],
  [
    "Who is it for?",
    "Any child who finds routines easier with pictures — roughly ages 3 to 11, though teenagers and adults use it too. It is popular with families of autistic children and children with ADHD or other SEND, and with teachers and childminders.",
  ],
  [
    "Is this therapy?",
    "No. Golden Steps Routines is a visual planning tool. It is not therapy, a diagnosis or a behaviour programme. If you have concerns about your child, speak to your GP, health visitor or school SENCo.",
  ],
  [
    "Will it make noises or flash?",
    "No sounds, no flashing, no confetti and no countdown. There is an optional read-aloud button that uses your device’s own voice.",
  ],
  [
    "Can I use my own photos?",
    "Yes. Any step can show a photo instead of a picture. Photos are shrunk and kept on your device only.",
  ],
  [
    "Can I use it on more than one device?",
    "You can send any routine to another phone with a share link. Automatic syncing between devices is planned for the Family plan.",
  ],
];

export default function Home() {
  return (
    <>
      <HashRedirect />
      <SiteNav current="home" />
      <main id="main" className="landing">
        <section className="hero wrap">
          <div className="hero-copy">
            <span className="eyebrow pill-eyebrow">
              Free picture routines for children
            </span>
            <h1>
              Calmer mornings, <span className="hl">one picture</span> at a
              time.
            </h1>
            <p className="lead">
              Golden Steps Routines turns your child’s morning, after-school or bedtime
              routine into clear picture steps. Run it on your phone with a big
              Done button, or print it for the fridge — in under a minute.
            </p>
            <div className="hero-ctas">
              <Link href="/studio" className="btn btn-primary btn-lg">
                Make a routine — it’s free
              </Link>
              <Link href="#how" className="btn btn-soft btn-lg">
                See how it works
              </Link>
            </div>
            <ul className="trust">
              <li>No sign-up</li>
              <li>No ads or tracking</li>
              <li>Prints on A4</li>
            </ul>
          </div>
          <HeroMockup />
        </section>

        <section className="section wrap" aria-labelledby="who">
          <div className="section-head">
            <span className="eyebrow">Who it’s for</span>
            <h2 id="who">Made for the people who run the routine</h2>
          </div>
          <div className="card-grid three">
            {AUDIENCES.map(([icon, cat, title, body]) => (
              <article className="feature-card" key={title}>
                <Icon name={icon} category={cat} size={56} />
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
        </section>

        <section
          className="section section-tint"
          id="how"
          aria-labelledby="how-title"
        >
          <div className="wrap">
            <div className="section-head">
              <span className="eyebrow">How it works</span>
              <h2 id="how-title">Three steps. About a minute.</h2>
            </div>
            <ol className="steps3">
              {STEPS.map(([icon, cat, title, body], i) => (
                <li key={title} className="step3">
                  <span className="step3-num">{i + 1}</span>
                  <Icon name={icon} category={cat} size={64} />
                  <h3>{title}</h3>
                  <p>{body}</p>
                </li>
              ))}
            </ol>
            <div className="center">
              <Link href="/studio" className="btn btn-primary btn-lg">
                Try it now
              </Link>
            </div>
          </div>
        </section>

        <section className="section wrap" aria-labelledby="features">
          <div className="section-head">
            <span className="eyebrow">What’s inside</span>
            <h2 id="features">Everything you need, nothing you don’t</h2>
          </div>
          <div className="card-grid four">
            {FEATURES.map(([icon, cat, title, body]) => (
              <article className="mini-card" key={title}>
                <Icon name={icon} category={cat} size={44} />
                <div>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="section wrap">
          <div className="privacy-band">
            <div className="privacy-lock" aria-hidden="true">
              <svg viewBox="0 0 48 48">
                <rect x="10" y="21" width="28" height="21" rx="5" />
                <path d="M16 21v-5a8 8 0 0 1 16 0v5M24 29v5" />
              </svg>
            </div>
            <div>
              <h2>Private by design</h2>
              <p>
                Your routines, photos and notes stay on your device. No account,
                no cookies for tracking, no analytics, no ads. We couldn’t see
                your child’s routine even if we wanted to.
              </p>
              <Link href="/privacy" className="text-link">
                Read our privacy page →
              </Link>
            </div>
          </div>
        </section>

        <section
          className="section section-tint"
          aria-labelledby="pricing-title"
        >
          <div className="wrap">
            <div className="section-head">
              <span className="eyebrow">Pricing</span>
              <h2 id="pricing-title">Free for every family</h2>
            </div>
            <div className="price-teaser">
              <div className="price-card is-main">
                <h3>Free</h3>
                <div className="price">
                  £0 <small>forever</small>
                </div>
                <p>
                  The whole studio: all pictures, Child mode, First / Then, four
                  print layouts, photos and themes.
                </p>
                <Link href="/studio" className="btn btn-primary">
                  Start free
                </Link>
              </div>
              <div className="price-card">
                <h3>
                  Family <span className="soon">Coming soon</span>
                </h3>
                <div className="price">
                  {PRICES.monthly}{" "}
                  <small>a month, or {PRICES.yearly} a year</small>
                </div>
                <p>
                  Sync between phones, share with grandparents and school, extra
                  picture packs and printables.
                </p>
                <Link href="/pricing" className="btn btn-soft">
                  See the plans
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section
          className="section wrap narrow"
          id="faq"
          aria-labelledby="faq-title"
        >
          <div className="section-head">
            <span className="eyebrow">Questions</span>
            <h2 id="faq-title">Frequently asked</h2>
          </div>
          <div className="faq">
            {FAQ.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="section wrap">
          <div className="cta-band">
            <h2>Make tomorrow morning easier</h2>
            <p>It takes about a minute, and there’s nothing to sign up for.</p>
            <Link href="/studio" className="btn btn-light btn-lg">
              Make a routine — it’s free
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
