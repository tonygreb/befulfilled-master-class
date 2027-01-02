import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Layout from "../components/Layout";
import {
  JOURNAL_PRODUCT_URL,
  isProductionHost,
  journalCartUrl,
  readWelcomeState,
} from "../lib/welcome";

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    typeof window === "undefined"
      ? false
      : window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(media.matches);
    onChange();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

const BURST = Array.from({ length: 18 }, (_, index) => index);

export default function WelcomePage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const reducedMotion = usePrefersReducedMotion();
  const previewRequested = params.get("preview") === "1";
  const previewAllowed = previewRequested && !isProductionHost();
  const saved = useMemo(() => readWelcomeState(), []);
  const allowed = previewAllowed || Boolean(saved);

  useEffect(() => {
    if (!allowed) navigate("/", { replace: true });
  }, [allowed, navigate]);

  if (!allowed) return null;

  const code = previewAllowed ? null : saved?.journalBonusCode?.trim() || null;
  const discountUrl = previewAllowed ? null : saved?.journalDiscountUrl?.trim() || null;
  const claimHref = code
    ? discountUrl?.includes("/cart/")
      ? discountUrl
      : journalCartUrl(code)
    : JOURNAL_PRODUCT_URL;

  return (
    <Layout>
      <section className="bfmc-welcome">
        {!reducedMotion && (
          <div className="bfmc-burst" aria-hidden="true">
            {BURST.map((piece) => (
              <span key={piece} className={`bfmc-burst-piece bfmc-burst-${piece % 6}`} />
            ))}
          </div>
        )}

        <div className="bfmc-welcome-card">
          {previewAllowed && (
            <p className="bfmc-preview-flag">Preview. No discount code is issued.</p>
          )}
          <p className="bfmc-welcome-kicker">Master Class</p>
          <h1>You&apos;re in.</h1>
          <p className="bfmc-welcome-gift">
            Here&apos;s a welcome gift: the BeFulfilled Journal at 50% off
          </p>
          <p className="bfmc-welcome-note">
            Check your inbox and confirm your email to open all 12 weeks. The welcome gift is for one journal.
          </p>

          <div className="bfmc-welcome-product">
            <img
              src="/images/hero-journal-poster.webp"
              alt="The BeFulfilled Journal open on a table"
              width={1600}
              height={935}
            />
            <img
              className="bfmc-welcome-cover"
              src="/images/journal-cover.webp"
              alt=""
              width={720}
              height={1050}
            />
          </div>

          <p className="bfmc-welcome-price">
            <s>$30</s> <span aria-hidden="true">→</span> <strong>$15</strong>
          </p>

          {code && <p className="bfmc-welcome-code">{code}</p>}

          <a href={claimHref} className="bfmc-chunk bfmc-chunk-sun">
            Claim My 50% Off
          </a>
          {!code && (
            <p className="bfmc-welcome-fine">
              This opens the journal page. No discount code is issued while the gift is turned off.
            </p>
          )}
          <Link to="/course" className="bfmc-welcome-start">
            Start Week 1
          </Link>
        </div>
      </section>
    </Layout>
  );
}
