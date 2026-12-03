import type { Metadata } from "next";
import Link from "next/link";
import SiteNav from "../../components/SiteNav";
import SiteFooter from "../../components/SiteFooter";
import { CONTACT_EMAIL, WAITLIST_URL } from "../../lib/config";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "Golden Steps Routines keeps your routines on your device. No account, no tracking, no analytics, no ads.",
  alternates: { canonical: "/privacy" },
};

export default function Privacy() {
  return (
    <>
      <SiteNav current="privacy" />
      <main id="main" className="page wrap narrow prose">
        <header className="page-head">
          <span className="eyebrow">Privacy</span>
          <h1>Your routines stay with you</h1>
          <p className="lead">
            The short version: we don’t collect anything about you or your
            child. Here is the plain-English detail.
          </p>
          <p className="muted small">Last updated: 24 November 2026</p>
        </header>

        <div className="summary-cards">
          <div>
            <strong>No account</strong>
            <span>No sign-up, email or password.</span>
          </div>
          <div>
            <strong>No tracking</strong>
            <span>No analytics, advertising or tracking cookies.</span>
          </div>
          <div>
            <strong>On your device</strong>
            <span>Routines and photos never leave it.</span>
          </div>
        </div>

        <h2>What is stored, and where</h2>
        <p>
          When you build a routine, Golden Steps Routines saves it in your browser’s
          own storage (called “local storage”) on the phone, tablet or computer
          you are using. That includes your routines, step names, timers, any
          nicknames you add for family members, photos you choose, stories and
          notes, and your display choice.
        </p>
        <p>
          This information is not sent to us or anyone else. We have no copy of
          it and cannot see it.
        </p>

        <h2>Photos</h2>
        <p>
          If you add a photo to a step, it is shrunk on your device and saved in
          the same local storage. Photos are never uploaded and are left out of
          share links.
        </p>

        <h2>Share links</h2>
        <p>
          When you copy a share link, the routine (step names, pictures and
          timers) is written into the link itself, after the “#”. That part of a
          link is not sent to our server when the link is opened. Anyone you
          send the link to can see the routine, so only share it with people you
          trust.
        </p>

        <h2>Cookies, analytics and adverts</h2>
        <p>
          We do not use analytics, advertising, tracking pixels or tracking
          cookies, and we do not sell or share data. Like any website, the
          company that hosts the site may keep short-term technical logs (such
          as IP addresses) to keep the service secure and working.
        </p>

        <h2>Family plan list</h2>
        {WAITLIST_URL ? (
          <p>
            If you choose to join the Family plan list, we store the email
            address you give us and the fact that you agreed to be contacted,
            and use it only to tell you when the Family plan opens. You can ask
            us to delete it at any time.
          </p>
        ) : (
          <p>We are not collecting any email addresses at the moment.</p>
        )}

        <h2>Children</h2>
        <p>
          Golden Steps Routines is designed to be used by a parent or carer, with the
          child using Child mode. We do not ask for a child’s name, age or any
          details. If you add a nickname, it stays on your device.
        </p>

        <h2>Deleting your data</h2>
        <p>
          You are in control. Delete routines in “My routines”, or clear this
          site’s data in your browser settings to remove everything at once.
          Uninstalling the browser or resetting the device also removes it.
        </p>

        <h2>Changes</h2>
        <p>
          If we add accounts or paid features in future, we will update this
          page before they launch and explain clearly what is stored and why.
          Nothing will change for the free, on-device studio without notice.
        </p>

        {CONTACT_EMAIL && (
          <>
            <h2>Contact</h2>
            <p>
              Questions about privacy? Email{" "}
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
            </p>
          </>
        )}

        <p>
          <Link href="/studio" className="btn btn-primary">
            Back to the studio
          </Link>
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
