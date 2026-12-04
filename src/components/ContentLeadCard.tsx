import { ContactForm } from "@/components/ContactForm";

export function ContentLeadCard({
  source,
  service,
  heading,
  description,
  compact = false,
  id,
  formIdPrefix,
}: {
  source: string;
  service: string;
  heading: string;
  description: string;
  compact?: boolean;
  id?: string;
  formIdPrefix: string;
}) {
  return (
    <div
      id={id}
      className={`rounded-2xl border border-border bg-card ${compact ? "p-5 sm:p-6" : "p-8"}`}
    >
      <h2 className={`font-bold ${compact ? "text-lg" : "text-xl"}`}>
        {heading}
      </h2>
      <p className="mt-2 text-sm text-muted">{description}</p>
      <div className={compact ? "mt-4" : "mt-6"}>
        <ContactForm
          source={source}
          service={service}
          compact={compact}
          idPrefix={formIdPrefix}
        />
      </div>
    </div>
  );
}
