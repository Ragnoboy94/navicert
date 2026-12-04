import { ContentLeadCard } from "@/components/ContentLeadCard";

/** Обёртка для страниц услуг — прежние тексты про оформление. */
export function ServiceLeadCard({
  slug,
  title,
  priceFrom,
  compact = false,
  id,
  formIdPrefix,
}: {
  slug: string;
  title: string;
  priceFrom?: string;
  compact?: boolean;
  id?: string;
  formIdPrefix: string;
}) {
  return (
    <ContentLeadCard
      id={id}
      source={`service:${slug}`}
      service={title}
      heading="Заказать оформление"
      description={
        priceFrom
          ? `Ориентировочная стоимость — ${priceFrom}. Оставьте заявку — рассчитаем точную цену и сроки бесплатно.`
          : "Оставьте заявку — рассчитаем стоимость и сроки бесплатно."
      }
      compact={compact}
      formIdPrefix={formIdPrefix}
    />
  );
}
