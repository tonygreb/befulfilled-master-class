import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import AccessibilityWidget from "./AccessibilityWidget";
import {
  AI_DISCLOSURE,
  copyrightNotice,
  EDUCATIONAL_DISCLAIMER,
} from "../../shared/course";

type LayoutProps = {
  children: ReactNode;
  dark?: boolean;
  signedIn?: boolean;
};

function Logo() {
  return (
    <img
      src="/images/v3/bf-logo-official.webp"
      alt="BeFulfilled"
      width={536}
      height={87}
      className="v3-logo"
    />
  );
}

export default function Layout({ children, signedIn = false }: LayoutProps) {
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const isCourse = pathname === "/course";
  const startHref = isHome ? "#start" : "/#start";

  return (
    <div className="min-h-screen bg-white text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-bf-blue focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>

      <header className="v3-nav">
        <Link to="/" className="v3-brand" aria-label="BeFulfilled Master Class home">
          <Logo />
          <span className="v3-brand-sub">Master Class</span>
        </Link>

        <nav aria-label="Primary" className="v3-nav-right">
          {!signedIn && !isCourse && (
            <Link to="/course" className="v3-signin">
              Sign In
            </Link>
          )}
          <span className="v3-free-pill">100% Free Course</span>
          {signedIn ? (
            <Link to="/course" className="v3-nav-cta v3-press">
              Open Class
            </Link>
          ) : (
            <a href={startHref} className="v3-nav-cta v3-press">
              Start Free
            </a>
          )}
        </nav>
      </header>

      <main id="main">{children}</main>

      <footer className="v3-footer">
        <div className="v3-footer-row">
          <Link to="/" className="v3-footer-brand" aria-label="BeFulfilled Master Class home">
            <span className="v3-footer-plate">
              <img
                src="/images/v3/bf-logo-official.webp"
                alt="BeFulfilled"
                width={536}
                height={87}
              />
            </span>
            <span className="v3-footer-sub">Master Class</span>
          </Link>
          <p>{copyrightNotice()}</p>
          <nav aria-label="Footer" className="v3-footer-links">
            <Link to="/faq">FAQ</Link>
            <Link to="/privacy">Privacy</Link>
            <Link to="/terms">Terms</Link>
            <Link to="/opt-out">Opt Out</Link>
            <Link to="/accessibility">Accessibility</Link>
            <button
              type="button"
              className="bfmc-a11y-header"
              aria-label="Open accessibility options"
              onClick={() => window.dispatchEvent(new Event("bfmc-open-a11y"))}
            >
              Access
            </button>
          </nav>
        </div>
        <div className="v3-footer-note">
          <p>{EDUCATIONAL_DISCLAIMER}</p>
          <p>{AI_DISCLOSURE}</p>
        </div>
      </footer>

      <AccessibilityWidget />
    </div>
  );
}
