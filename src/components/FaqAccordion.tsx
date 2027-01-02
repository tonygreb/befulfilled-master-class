import { useState } from "react";
import type { FaqItem } from "../lib/faq";

export default function FaqAccordion({
  items,
}: {
  items: FaqItem[];
  dark?: boolean;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="v3-faq-list">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.question} className="v3-faq-item py-4">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="v3-press flex w-full items-center justify-between gap-4 text-left"
            >
              <span className="font-heading text-base text-ink sm:text-lg">
                {item.question}
              </span>
              <span className="text-xl text-bf-blue" aria-hidden="true">
                {isOpen ? "−" : "+"}
              </span>
            </button>
            <div className={`v3-faq-panel ${isOpen ? "is-open" : ""}`}>
              <div>
                <p className="mt-3 pr-8 text-sm leading-6 text-muted">{item.answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
