import LegalPage from "../components/LegalPage";

export default function PrivacyPage() {
  return (
    <LegalPage eyebrow="Privacy Policy" title="Privacy Policy" updated="December 20, 2026">
      <p>
        Tony Grebmeier / TAEO, LLC operates the BeFulfilled Master Class at befulfilledmasterclass.com. We respect your privacy and collect only the information needed to deliver your free course access, remember your lesson progress, and honor your email preferences.
      </p>
      <h2 className="pt-4 font-heading text-2xl text-ink">Information We Collect</h2>
      <p>
        When you enroll, we collect your email address, optional first name, basic referral parameters if present, and the weeks you mark complete inside the course. We also record email delivery logs, unsubscribes, and bounce or complaint suppressions so we never email an address that has opted out or bounced.
      </p>
      <h2 className="pt-4 font-heading text-2xl text-ink">How We Use Your Information</h2>
      <p>
        We use your information to send your confirmation email, welcome message, and requested sign-in links, and to keep your self-paced course progress synced across visits. We do not sell your personal information to third parties.
      </p>
      <h2 id="california" className="pt-4 font-heading text-2xl text-ink">
        Your California Privacy Rights
      </h2>
      <p>
        California residents may request access to, correction of, or deletion of personal information we hold under the California Consumer Privacy Act (CCPA/CPRA). To submit a request or ask a privacy question, email masterclass@tonygrebmeier.com. We will never discriminate against you for exercising your privacy rights.
      </p>
      <h2 className="pt-4 font-heading text-2xl text-ink">Cookies and Sessions</h2>
      <p>
        We use a strictly necessary, signed HttpOnly session cookie to keep you signed in to the course after you confirm your email, and local browser storage only if you customize display options in the Accessibility panel. We do not run third-party advertising trackers on this site.
      </p>
    </LegalPage>
  );
}
