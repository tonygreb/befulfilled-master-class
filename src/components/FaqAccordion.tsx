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
          <div key={item.question} className="v3-faq-item">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="v3-press flex w-full items-center justify-between gap-3 text-left"
            >
              <span className="v3-faq-q font-heading text-ink">
                {item.question}
              </span>
              <span className="text-lg text-bf-blue" aria-hidden="true">
                {isOpen ? "−" : "+"}
              </span>
            </button>
            <div className={`v3-faq-panel ${isOpen ? "is-open" : ""}`}>
              <div>
                <p className="v3-faq-a">{item.answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
