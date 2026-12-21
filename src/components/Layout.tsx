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

      {/* Footer modeled on tonygrebmeier.com: brand on top, 2 side-by-side columns even on mobile, compact disclosures, single copyright line */}
      <footer className="on-dark border-t border-white/10 bg-charcoal text-cream">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:py-14">
          <div className="pb-8">
            <Link
              to="/"
              className="font-serif text-2xl tracking-tight text-cream transition hover:text-bf-blue-bright sm:text-3xl"
            >
              BeFulfilled Master Class
            </Link>
            <p className="mt-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-bf-blue-bright">
              Tony Grebmeier
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-6 pb-8 sm:max-w-lg">
            <nav aria-label="Course" className="flex flex-col gap-2.5 text-sm">
              <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-bf-blue-bright">
                Course
              </p>
              <Link to="/" className="w-fit text-cream/78 transition hover:text-cream">
                Overview
              </Link>
              <Link to="/#curriculum" className="w-fit text-cream/78 transition hover:text-cream">
                12-Week Curriculum
              </Link>
              <Link to="/course" className="w-fit text-cream/78 transition hover:text-cream">
                Student Sign In
              </Link>
              <Link to="/faq" className="w-fit text-cream/78 transition hover:text-cream">
                FAQ
              </Link>
            </nav>

            <nav aria-label="Policies" className="flex flex-col gap-2.5 text-sm">
              <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-bf-blue-bright">
                Policies
              </p>
              <Link to="/privacy" className="w-fit text-cream/78 transition hover:text-cream">
                Privacy Policy
              </Link>
              <Link to="/privacy#california" className="w-fit text-cream/78 transition hover:text-cream">
                California Privacy
              </Link>
              <Link to="/terms" className="w-fit text-cream/78 transition hover:text-cream">
                Terms &amp; Disclaimer
              </Link>
              <Link to="/opt-out" className="w-fit text-cream/78 transition hover:text-cream">
                How to Opt Out
              </Link>
              <Link to="/accessibility" className="w-fit text-cream/78 transition hover:text-cream">
                Accessibility
              </Link>
            </nav>
          </div>

          <div className="max-w-3xl space-y-2 pb-6 text-xs leading-5 text-cream/55">
            <p>{EDUCATIONAL_DISCLAIMER}</p>
            <p>{AI_DISCLOSURE}</p>
          </div>

          <div className="border-t border-white/10 pt-5 text-xs text-cream/65">
            <p>{COPYRIGHT}</p>
          </div>
        </div>
      </footer>

      <AccessibilityWidget />
    </div>
  );
}
