import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import AccessibilityWidget from "./AccessibilityWidget";
import BrandLogo from "./BrandLogo";
import {
  AI_DISCLOSURE,
  COPYRIGHT,
  EDUCATIONAL_DISCLAIMER,
} from "../../shared/course";

type LayoutProps = {
  children: ReactNode;
  dark?: boolean;
  signedIn?: boolean;
};

export default function Layout({ children, signedIn = false }: LayoutProps) {
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const isCourse = pathname === "/course";

  return (
    <div className="min-h-screen bg-white text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-bf-blue focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>

      <div className="bfmc-topbar bg-ink px-3 py-2 text-center text-[12.5px] font-medium tracking-[0.01em] text-white/92">
        Free class
        <span className="mx-2 opacity-40">·</span>
        Journal 50% off when you join
      </div>

      <header className="sticky top-0 z-40 bg-white/92 text-ink backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3.5">
          <Link
            to="/"
            className="flex items-center gap-3 whitespace-nowrap"
            aria-label="BeFulfilled Master Class home"
          >
            <BrandLogo className="h-7 w-auto sm:h-8" />
            <span className="hidden text-[11px] font-semibold uppercase tracking-[0.18em] text-muted sm:inline">
              Master Class
            </span>
          </Link>

          <nav aria-label="Primary" className="flex items-center gap-4 text-sm text-muted">
            {!signedIn && !isCourse && (
              <Link to="/course" className="hidden hover:text-ink sm:inline">
                Sign In
              </Link>
            )}
            <button
              type="button"
              className="bfmc-a11y-header sm:hidden"
              aria-label="Open accessibility options"
              onClick={() => window.dispatchEvent(new Event("bfmc-open-a11y"))}
            >
              Access
            </button>
            <Link to="/faq" className="hover:text-ink">
              FAQ
            </Link>
            {signedIn ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.12em] text-bf-blue">
                <span className="h-1.5 w-1.5 rounded-full bg-bf-blue" aria-hidden="true" />
                Enrolled
              </span>
            ) : isHome ? (
              <a
                href="#enroll"
                className="whitespace-nowrap rounded-full bg-bf-blue px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.11em] text-white transition hover:bg-bf-blue-hover"
              >
                Start Free
              </a>
            ) : (
              <Link
                to="/#enroll"
                className="whitespace-nowrap rounded-full bg-bf-blue px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.11em] text-white transition hover:bg-bf-blue-hover"
              >
                Start Free
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main id="main">{children}</main>

      <footer className="bg-cool text-ink">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:py-14">
          <div className="pb-8">
            <Link to="/" className="inline-flex items-center gap-3" aria-label="BeFulfilled Master Class home">
              <BrandLogo className="h-8 w-auto" />
            </Link>
            <p className="mt-3 font-heading text-lg tracking-[0.08em] text-ink">
              Master Class
            </p>
            <p className="mt-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-bf-blue">
              Tony Grebmeier
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-6 pb-8 sm:max-w-lg">
            <nav aria-label="Course" className="flex flex-col gap-2.5 text-sm">
              <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-bf-blue">
                Course
              </p>
              <Link to="/" className="w-fit text-muted transition hover:text-ink">
                Overview
              </Link>
              <Link to="/#curriculum" className="w-fit text-muted transition hover:text-ink">
                12-Week Curriculum
              </Link>
              <Link to="/course" className="w-fit text-muted transition hover:text-ink">
                Student Sign In
              </Link>
              <Link to="/faq" className="w-fit text-muted transition hover:text-ink">
                FAQ
              </Link>
            </nav>

            <nav aria-label="Policies" className="flex flex-col gap-2.5 text-sm">
              <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-bf-blue">
                Policies
              </p>
              <Link to="/privacy" className="w-fit text-muted transition hover:text-ink">
                Privacy Policy
              </Link>
              <Link to="/privacy#california" className="w-fit text-muted transition hover:text-ink">
                California Privacy
              </Link>
              <Link to="/terms" className="w-fit text-muted transition hover:text-ink">
                Terms &amp; Disclaimer
              </Link>
              <Link to="/opt-out" className="w-fit text-muted transition hover:text-ink">
                How to Opt Out
              </Link>
              <Link to="/accessibility" className="w-fit text-muted transition hover:text-ink">
                Accessibility
              </Link>
            </nav>
          </div>

          <div className="max-w-3xl space-y-2 pb-6 text-xs leading-5 text-muted">
            <p>{EDUCATIONAL_DISCLAIMER}</p>
            <p>{AI_DISCLOSURE}</p>
          </div>

          <div className="pt-5 text-xs text-muted">
            <p>{COPYRIGHT}</p>
          </div>
        </div>
      </footer>

      <AccessibilityWidget />
    </div>
  );
}
