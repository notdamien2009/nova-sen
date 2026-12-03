import type { Metadata } from "next";
import Link from "next/link";
import SiteNav from "../../components/SiteNav";
import SiteFooter from "../../components/SiteFooter";
import Icon from "../../components/Icon";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Accounts arrive with the Ready Steady Routines Family plan.",
  robots: { index: false },
};

export default function Login() {
  return (
    <>
      <SiteNav current="login" />
      <main id="main" className="page wrap narrow">
        <div className="soon-card">
          <Icon name="people" category="bedtime" size={72} />
          <span className="soon">Coming soon</span>
          <h1>Accounts are on the way</h1>
          <p className="lead">
            Signing in will arrive with the Family plan, so you can sync
            routines between devices. You do not need an account to use Routine
            Studio — everything works now and saves on this device.
          </p>
          <div className="btn-row center">
            <Link href="/studio" className="btn btn-primary btn-lg">
              Open the studio
            </Link>
            <Link href="/pricing" className="btn btn-soft btn-lg">
              About the Family plan
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
