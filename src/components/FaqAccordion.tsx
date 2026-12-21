import { useState } from "react";
import type { FaqItem } from "../lib/faq";

export default function FaqAccordion({
  items,
  dark = false,
}: {
  items: FaqItem[];
  dark?: boolean;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className={dark ? "divide-y divide-white/10 border-y border-white/10" : "divide-y divide-ink/10 border-y border-ink/10"}>
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.question} className="py-4">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="flex w-full items-center justify-between gap-4 text-left"
            >
              <span className={dark ? "font-serif text-xl text-cream sm:text-2xl" : "font-serif text-xl text-ink sm:text-2xl"}>
                {item.question}
              </span>
              <span className={dark ? "text-xl text-bf-blue-bright" : "text-xl text-bf-blue"} aria-hidden="true">
                {isOpen ? "−" : "+"}
              </span>
            </button>
            {isOpen && (
              <p className={dark ? "mt-3 pr-8 text-sm leading-6 text-cream/75" : "mt-3 pr-8 text-sm leading-6 text-muted"}>
                {item.answer}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
