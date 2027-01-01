import LegalPage from "../components/LegalPage";

export default function AccessibilityPage() {
  return (
    <LegalPage eyebrow="Accessibility" title="Accessibility Statement" updated="December 20, 2026">
      <p>
        Tony Grebmeier / TAEO, LLC is committed to making the BeFulfilled Master Class accessible to all students, including people using screen readers, keyboard navigation, and custom display settings.
      </p>
      <h2 className="pt-4 font-heading text-2xl text-ink">Built-In Accessibility Controls</h2>
      <p>
        Every page on this site includes an accessibility side tab where you can adjust text size (Normal, Large, Extra Large), enable High Contrast mode, switch to a Readable Font, highlight links, or turn on Reduce Motion. Your preferences are saved locally in your browser.
      </p>
      <h2 className="pt-4 font-heading text-2xl text-ink">Feedback and Support</h2>
      <p>
        If you encounter an accessibility barrier anywhere on befulfilledmasterclass.com or need a course resource in an alternate format, please email masterclass@tonygrebmeier.com and we will respond promptly.
      </p>
    </LegalPage>
  );
}
