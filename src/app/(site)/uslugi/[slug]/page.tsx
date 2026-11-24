import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckCircle } from "lucide-react";
import { getPublishedServices, getService, getSite } from "@/lib/content";
import { ArticleBodyContent } from "@/components/ArticleBodyContent";
import { ContactForm } from "@/components/ContactForm";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { faqJsonLd, PageFaq } from "@/components/PageFaq";
import { ServicePrice } from "@/components/ServicePrice";
import { ServiceImageLightbox } from "@/components/uslugi/ServiceImageLightbox";
import { parsePriceRub } from "@/lib/seo";

export function generateStaticParams() {
  return getPublishedServices().map((s) => ({ slug: s.slug }));
}

export const dynamicParams = true;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return {};

  return {
    title: service.seo.title,
    description: service.seo.description,
    alternates: { canonical: `/uslugi/${slug}` },
    openGraph: {
      title: service.seo.title,
      description: service.seo.description,
      url: `/uslugi/${slug}`,
      type: "article",
      ...(service.image && {
        images: [{ url: service.image, alt: service.title }],
      }),
    },
  };
}

export default async function ServicePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();

  const site = getSite();
  const priceValue = parsePriceRub(service.priceFrom);
  const serviceFaq = service.faq || [];
  const serviceFaqLd = faqJsonLd(serviceFaq);
  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.description,
    provider: { "@type": "Organization", name: site.name },
    ...(priceValue && {
      offers: {
        "@type": "Offer",
        priceCurrency: "RUB",
        price: priceValue,
        description: service.priceFrom,
        availability: "https://schema.org/InStock",
      },
    }),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />
      {serviceFaqLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceFaqLd) }}
        />
      )}

      <div className="surface-muted section-compact">
        <div className="container-page max-w-4xl">
          <Breadcrumbs
            items={[
              { label: "Главная", href: "/" },
              { label: "Услуги", href: "/uslugi" },
              { label: service.shortTitle },
            ]}
          />
          <div className="grid gap-8 lg:grid-cols-[1fr_280px] lg:items-start">
            <div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                {service.title}
              </h1>
              {service.priceFrom && (
                <div className="mt-4">
                  <p className="mb-1 text-sm font-medium text-muted">
                    Стоимость оформления
                  </p>
                  <ServicePrice price={service.priceFrom} size="lg" />
                </div>
              )}
              <p className="mt-4 text-lg leading-relaxed text-muted">
                {service.description}
              </p>
            </div>
            {service.image && (
              <ServiceImageLightbox src={service.image} alt={service.title} />
            )}
          </div>
        </div>
      </div>

      <div className="surface-white section container-page max-w-4xl">
        {service.body?.trim() && (
          <ArticleBodyContent text={service.body} />
        )}

        {service.features.length > 0 && (
          <section className={service.body?.trim() ? "mt-12" : undefined}>
            <h2 className="text-xl font-bold">Что входит в услугу</h2>
            <ul className="mt-6 space-y-3">
              {service.features.map((feature) => (
                <li key={feature} className="flex items-start gap-3">
                  <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                  <span className="text-muted">{feature}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <PageFaq items={serviceFaq} />

        <div className="mt-12 rounded-2xl border border-border bg-card p-8">
          <h2 className="text-xl font-bold">Заказать оформление</h2>
          <p className="mt-2 text-sm text-muted">
            {service.priceFrom
              ? `Ориентировочная стоимость — ${service.priceFrom}. Оставьте заявку — рассчитаем точную цену и сроки бесплатно.`
              : "Оставьте заявку — рассчитаем стоимость и сроки бесплатно."}
          </p>
          <div className="mt-6">
            <ContactForm source={`service:${slug}`} service={service.title} />
          </div>
        </div>
      </div>
    </>
  );
}
