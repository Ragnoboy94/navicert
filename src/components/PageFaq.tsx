import { ChevronDown } from "lucide-react";
import type { FaqItem } from "@/lib/types";

export function PageFaq({
  items,
  id,
}: {
  items: FaqItem[];
  id?: string;
}) {
  const list = items.filter((item) => item.question.trim());
  if (list.length === 0) return null;

  return (
    <section id={id} className="mt-12 scroll-mt-36 lg:scroll-mt-28">
      <h2 className="text-xl font-bold">Часто задаваемые вопросы</h2>
      <div className="mt-4 flex flex-col gap-2">
        {list.map((item, index) => (
          <details
            key={`${index}-${item.question}`}
            className="card group overflow-hidden"
          >
            <summary className="flex cursor-pointer list-none items-start justify-between gap-3 px-4 py-2.5 text-sm font-semibold leading-snug text-foreground marker:content-none hover:bg-accent-soft/30 [&::-webkit-details-marker]:hidden">
              <span className="min-w-0 flex-1">{item.question}</span>
              <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-muted transition-transform duration-200 group-open:rotate-180" />
            </summary>
            {item.answer.trim() && (
              <div className="border-t border-border px-4 py-2.5 text-sm leading-relaxed text-muted">
                {item.answer}
              </div>
            )}
          </details>
        ))}
      </div>
    </section>
  );
}

export function faqJsonLd(items: FaqItem[]) {
  const list = items.filter((item) => item.question.trim() && item.answer.trim());
  if (list.length === 0) return null;

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: list.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}
