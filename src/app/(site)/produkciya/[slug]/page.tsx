import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FileText } from "lucide-react";
import { getPublishedCategories, getCategory, getSite } from "@/lib/content";
import { buildCategoryToc } from "@/lib/content-toc";
import { ArticleBodyContent } from "@/components/ArticleBodyContent";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ContentLeadCard } from "@/components/ContentLeadCard";
import { ContentSidebar } from "@/components/ContentSidebar";
import { MobileContentBar } from "@/components/MobileContentBar";
import { faqJsonLd, PageFaq } from "@/components/PageFaq";

export function generateStaticParams() {
  return getPublishedCategories().map((c) => ({ slug: c.slug }));
}

export const dynamicParams = true;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) return {};

  return {
    title: category.seo.title,
    description: category.seo.description,
    alternates: { canonical: `/produkciya/${slug}` },
    openGraph: {
      title: category.seo.title,
      description: category.seo.description,
      url: `/produkciya/${slug}`,
      type: "article",
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();

  const site = getSite();
  const hasBody = Boolean(category.body?.trim());
  const categoryFaq = category.faq || [];
  const categoryFaqLd = faqJsonLd(categoryFaq);
  const toc = buildCategoryToc(category);
  const leadDescription =
    "Определим точный перечень документов для вашей продукции.";

  const categoryJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `Сертификация: ${category.title}`,
    description: category.description,
    provider: { "@type": "Organization", name: site.name },
    areaServed: { "@type": "Country", name: "Россия" },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(categoryJsonLd) }}
      />
      {categoryFaqLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(categoryFaqLd) }}
        />
      )}
      <div>
        <div className="surface-muted section-compact">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <Breadcrumbs
              items={[
                { label: "Главная", href: "/" },
                { label: "Продукция", href: "/produkciya" },
                { label: category.title },
              ]}
            />
            <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              {category.title}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-muted">
              {category.description}
            </p>

            <div className="mt-8">
              <ContentLeadCard
                source={`category:${slug}`}
                service={category.title}
                heading="Бесплатная консультация"
                description={leadDescription}
                compact
                formIdPrefix="cat-top-"
              />
            </div>
          </div>
        </div>

        <div className="surface-white section container-page max-w-4xl">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="min-w-0">
              <MobileContentBar
                headings={toc}
                source={`category:${slug}`}
                service={category.title}
              />

              {hasBody && <ArticleBodyContent text={category.body!} />}

              {category.documents.length > 0 && (
                <section
                  id="dokumenty"
                  className={`scroll-mt-36 lg:scroll-mt-28 ${hasBody ? "mt-12" : ""}`}
                >
                  <h2 className="text-xl font-bold">Необходимые документы</h2>
                  <ul className="mt-6 space-y-3">
                    {category.documents.map((doc) => (
                      <li
                        key={doc}
                        className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-3"
                      >
                        <FileText className="h-5 w-5 shrink-0 text-primary" />
                        <span>{doc}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <PageFaq items={categoryFaq} id="faq" />

              <div className="mt-12 scroll-mt-36 lg:scroll-mt-28">
                <ContentLeadCard
                  id="zakazat"
                  source={`category:${slug}`}
                  service={category.title}
                  heading="Бесплатная консультация"
                  description={leadDescription}
                  formIdPrefix="cat-bottom-"
                />
              </div>
            </div>

            <aside className="relative hidden lg:block">
              <ContentSidebar
                headings={toc}
                source={`category:${slug}`}
                service={category.title}
              />
            </aside>
          </div>
        </div>
      </div>
    </>
  );
}
