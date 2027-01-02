import FaqAccordion from "../components/FaqAccordion";
import Layout from "../components/Layout";
import { FAQ_ITEMS } from "../lib/faq";

export default function FaqPage() {
  return (
    <Layout>
      <section className="mx-auto max-w-3xl px-5 py-14 sm:py-20">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bf-blue">
          Frequently Asked Questions
        </p>
        <h1 className="mt-2 font-heading text-3xl text-ink sm:text-4xl">
          Everything you need to know about the BeFulfilled Master Class
        </h1>
        <div className="mt-10">
          <FaqAccordion items={FAQ_ITEMS} />
        </div>
      </section>
    </Layout>
  );
}
