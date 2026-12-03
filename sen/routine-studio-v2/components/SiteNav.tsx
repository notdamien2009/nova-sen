import Link from "next/link";
import Logo from "./Logo";

export default function SiteNav({
  current,
}: {
  current?: "home" | "pricing" | "privacy" | "login";
}) {
  return (
    <header className="site-nav">
      <div className="wrap nav-inner">
        <Logo />
        <nav aria-label="Main">
          <Link href="/#how" className="nav-link hide-sm">
            How it works
          </Link>
          <Link
            href="/pricing"
            className="nav-link"
            aria-current={current === "pricing" ? "page" : undefined}
          >
            Pricing
          </Link>
          <Link
            href="/login"
            className="nav-link hide-sm"
            aria-current={current === "login" ? "page" : undefined}
          >
            Sign in
          </Link>
          <Link href="/studio" className="btn btn-primary btn-sm">
            Open studio
          </Link>
        </nav>
      </div>
    </header>
  );
}
