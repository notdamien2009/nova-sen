import Link from "next/link";
import SiteNav from "../components/SiteNav";
import Icon from "../components/Icon";

export default function NotFound() {
  return (
    <>
      <SiteNav />
      <main id="main" className="page wrap narrow">
        <div className="soon-card">
          <Icon name="extra-change-of-plan" category="changes" size={72} />
          <h1>Change of plan</h1>
          <p className="lead">We couldn’t find that page. It may have moved.</p>
          <div className="btn-row center">
            <Link href="/" className="btn btn-soft btn-lg">
              Home
            </Link>
            <Link href="/studio" className="btn btn-primary btn-lg">
              Open the studio
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
