import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import AccessibilityWidget from "./AccessibilityWidget";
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

export default function Layout({ children, dark = false, signedIn = false }: LayoutProps) {
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const isCourse = pathname === "/course";

  const headerClass =
    "sticky top-0 z-40 border-b backdrop-blur-md " +
    (dark
      ? "border-white/10 bg-charcoal/88 text-cream"
      : "hairline bg-cream/92 text-ink");

  const navClass =
    "flex items-center gap-4 text-sm " + (dark ? "text-cream/78" : "text-muted");

  const linkHover = dark ? "hover:text-cream" : "hover:text-ink";

  return (
    <div
      className={
        dark
          ? "on-dark min-h-screen bg-charcoal text-cream"
          : "min-h-screen bg-cream text-ink"
      }
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-bf-blue focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>

      <header className={headerClass}>
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3.5">
          <Link
            to="/"
            className="flex items-center gap-2 whitespace-nowrap text-xs font-semibold uppercase tracking-[0.2em]"
          >
            <span>Tony Grebmeier</span>
            <span className="hidden text-bf-blue-bright sm:inline">·</span>
            <span
              className={
                "hidden sm:inline " +
                (dark ? "font-normal text-cream/75" : "font-normal text-muted")
              }
            >
              BeFulfilled Master Class
            </span>
          </Link>

          <nav aria-label="Primary" className={navClass}>
            {!signedIn && !isCourse && (
              <Link to="/course" className={"hidden sm:inline " + linkHover}>
                Sign In
              </Link>
            )}
            <Link to="/faq" className={linkHover}>
              FAQ
            </Link>
            {signedIn ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-bf-blue-bright/35 bg-bf-blue/15 px-3 py-1 text-xs font-medium text-bf-ice">
                <span className="h-1.5 w-1.5 rounded-full bg-bf-blue-bright" aria-hidden="true" />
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

      {/* Clean, airy 3-tier footer modeled on tonygrebmeier.com */}
      <footer className="on-dark border-t border-white/10 bg-charcoal text-cream">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:py-16">
          {/* Tier 1: Brand row */}
          <div className="flex flex-col gap-3 border-b border-white/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Link
                to="/"
                className="font-serif text-2xl tracking-tight text-cream transition hover:text-bf-blue-bright sm:text-3xl"
              >
                BeFulfilled Master Class
              </Link>
              <p className="mt-1.5 max-w-md text-sm text-cream/65">
                Twelve self-paced video lessons with Tony Grebmeier across the six G.R.O.W.T.H. pillars.
              </p>
            </div>
            <span className="inline-flex w-fit items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-bf-blue-bright">
              Grateful · Real · Open-Minded · Willingness · Teachable · Honesty
            </span>
          </div>

          {/* Tier 2: Structured 2-column navigation */}
          <div className="grid gap-10 py-10 sm:grid-cols-2 md:grid-cols-[1fr_1fr_1.4fr]">
            <nav aria-label="Course" className="flex flex-col gap-2.5 text-sm">
              <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-bf-blue-bright">
                Course
              </p>
              <Link to="/" className="w-fit text-cream/75 transition hover:text-cream">
                Overview
              </Link>
              <Link to="/#curriculum" className="w-fit text-cream/75 transition hover:text-cream">
                12-Week Curriculum
              </Link>
              <Link to="/course" className="w-fit text-cream/75 transition hover:text-cream">
                Student Sign In
              </Link>
              <Link to="/faq" className="w-fit text-cream/75 transition hover:text-cream">
                Frequently Asked Questions
              </Link>
            </nav>

            <nav aria-label="Policies" className="flex flex-col gap-2.5 text-sm">
              <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-bf-blue-bright">
                Policies
              </p>
              <Link to="/privacy" className="w-fit text-cream/75 transition hover:text-cream">
                Privacy Policy
              </Link>
              <Link to="/privacy#california" className="w-fit text-cream/75 transition hover:text-cream">
                Your California Privacy Rights
              </Link>
              <Link to="/terms" className="w-fit text-cream/75 transition hover:text-cream">
                Terms &amp; Disclaimer
              </Link>
              <Link to="/opt-out" className="w-fit text-cream/75 transition hover:text-cream">
                How to Opt Out
              </Link>
              <Link to="/accessibility" className="w-fit text-cream/75 transition hover:text-cream">
                Accessibility
              </Link>
            </nav>

            <div className="space-y-3 text-xs leading-5 text-cream/55">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-bf-blue-bright">
                Disclosures
              </p>
              <p>{EDUCATIONAL_DISCLAIMER}</p>
              <p>{AI_DISCLOSURE}</p>
            </div>
          </div>

          {/* Tier 3: Legal bottom bar */}
          <div className="flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-cream/60 sm:flex-row sm:items-center sm:justify-between">
            <span>{COPYRIGHT}</span>
            <nav aria-label="Legal" className="flex flex-wrap gap-x-5 gap-y-2">
              <Link to="/privacy" className="transition hover:text-cream">
                Privacy
              </Link>
              <Link to="/terms" className="transition hover:text-cream">
                Terms
              </Link>
              <Link to="/opt-out" className="transition hover:text-cream">
                Opt Out
              </Link>
              <Link to="/accessibility" className="transition hover:text-cream">
                Accessibility
              </Link>
            </nav>
          </div>
        </div>
      </footer>

      <AccessibilityWidget />
    </div>
  );
}
