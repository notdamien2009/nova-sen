import Link from "next/link";
import Logo from "./Logo";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <div>
          <Logo />
          <p className="footer-note">
            Picture routines for calmer days. Made in the UK. A visual planning
            tool — not therapy, a diagnosis or a behaviour programme.
          </p>
        </div>
        <nav aria-label="Footer" className="footer-links">
          <Link href="/studio">Studio</Link>
          <Link href="/#how">How it works</Link>
          <Link href="/pricing">Pricing</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/#faq">FAQ</Link>
        </nav>
      </div>
      <div className="wrap footer-base">
        © {new Date().getFullYear()} Ready Steady Routines · No ads · No tracking
      </div>
    </footer>
  );
}
