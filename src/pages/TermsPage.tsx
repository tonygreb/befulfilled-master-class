import LegalPage from "../components/LegalPage";
import { AI_DISCLOSURE, copyrightNotice, EDUCATIONAL_DISCLAIMER } from "../../shared/course";

export default function TermsPage() {
  return (
    <LegalPage eyebrow="Terms & Disclaimer" title="Terms of Use & Disclaimer" updated="December 20, 2026">
      <p>
        By accessing or enrolling in the BeFulfilled Master Class at befulfilledmasterclass.com, you agree to these terms of use provided by Tony Grebmeier / TAEO, LLC.
      </p>
      <h2 className="pt-4 font-heading text-2xl text-ink">Educational Purpose Only</h2>
      <p>{EDUCATIONAL_DISCLAIMER}</p>
      <h2 className="pt-4 font-heading text-2xl text-ink">Course Access and Intellectual Property</h2>
      <p>
        All twelve video lessons, printable worksheets, journal sample pages, and written materials are provided for your personal, non-commercial use. You may not redistribute, resell, or republish course videos or PDFs without prior written permission from TAEO, LLC.
      </p>
      <h2 className="pt-4 font-heading text-2xl text-ink">AI Disclosure</h2>
      <p>{AI_DISCLOSURE}</p>
      <p className="pt-2 text-xs text-muted">{copyrightNotice()}</p>
    </LegalPage>
  );
}
