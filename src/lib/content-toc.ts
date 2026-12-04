import { htmlToPlainText, isArticleHtml } from "@/lib/article-body";
import type { Article, Category, FaqItem, Service } from "@/lib/types";

function hasFaq(items: FaqItem[] | undefined): boolean {
  return Boolean(items?.some((item) => item.question.trim()));
}

export type TocHeading = {
  id: string;
  text: string;
  level: 2 | 3;
};

const HEADING_RE = /<h([23])(\s[^>]*)?>([\s\S]*?)<\/h\1>/gi;
const MD_HEADING_RE = /^(#{2,3})\s+(.+)$/gm;

/** Кириллица → латиница: DOMPurify срезает id с не-ASCII, из-за этого ломается TOC. */
const CYR_TO_LAT: Record<string, string> = {
  а: "a",
  б: "b",
  в: "v",
  г: "g",
  д: "d",
  е: "e",
  ё: "e",
  ж: "zh",
  з: "z",
  и: "i",
  й: "y",
  к: "k",
  л: "l",
  м: "m",
  н: "n",
  о: "o",
  п: "p",
  р: "r",
  с: "s",
  т: "t",
  у: "u",
  ф: "f",
  х: "h",
  ц: "ts",
  ч: "ch",
  ш: "sh",
  щ: "sch",
  ъ: "",
  ы: "y",
  ь: "",
  э: "e",
  ю: "yu",
  я: "ya",
};

export function slugifyHeading(text: string): string {
  const slug = text
    .toLowerCase()
    .split("")
    .map((ch) => CYR_TO_LAT[ch] ?? ch)
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
  return slug || "section";
}

export function createHeadingIdFactory() {
  const used = new Map<string, number>();
  return (raw: string) => {
    const base = slugifyHeading(raw);
    const n = used.get(base) ?? 0;
    used.set(base, n + 1);
    return n === 0 ? base : `${base}-${n + 1}`;
  };
}

function headingLabel(inner: string): string {
  return htmlToPlainText(inner).replace(/\s+/g, " ").trim();
}

/** Добавляет id к h2/h3 и возвращает оглавление. */
export function annotateHtmlHeadings(html: string): {
  html: string;
  headings: TocHeading[];
} {
  const nextId = createHeadingIdFactory();
  const headings: TocHeading[] = [];
  const annotated = html.replace(HEADING_RE, (_full, level, attrs = "", inner) => {
    const text = headingLabel(inner);
    if (!text) return `<h${level}${attrs}>${inner}</h${level}>`;
    const existing = /\sid=["']([^"']+)["']/i.exec(attrs)?.[1];
    const id = existing || nextId(text);
    headings.push({ id, text, level: Number(level) as 2 | 3 });
    const rest = attrs.replace(/\s*id=["'][^"']*["']/i, "");
    return `<h${level}${rest} id="${id}">${inner}</h${level}>`;
  });
  return { html: annotated, headings };
}

export function markdownHeadingText(line: string): string {
  return headingLabel(
    line
      .replace(/\*\*|~~|`/g, "")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
  );
}

export function extractMarkdownHeadings(text: string): TocHeading[] {
  const nextId = createHeadingIdFactory();
  const headings: TocHeading[] = [];
  MD_HEADING_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = MD_HEADING_RE.exec(text)) !== null) {
    const level = match[1].length as 2 | 3;
    const textValue = markdownHeadingText(match[2]);
    if (!textValue) continue;
    headings.push({ id: nextId(textValue), text: textValue, level });
  }
  return headings;
}

export function extractBodyHeadings(body: string | undefined): TocHeading[] {
  const text = body?.trim();
  if (!text) return [];
  if (isArticleHtml(text)) return annotateHtmlHeadings(text).headings;
  return extractMarkdownHeadings(text);
}

export function buildServiceToc(service: Service): TocHeading[] {
  const headings = [...extractBodyHeadings(service.body)];
  if (service.features.length > 0) {
    headings.push({
      id: "chto-vhodit",
      text: "Что входит в услугу",
      level: 2,
    });
  }
  if (hasFaq(service.faq)) {
    headings.push({
      id: "faq",
      text: "Часто задаваемые вопросы",
      level: 2,
    });
  }
  headings.push({
    id: "zakazat",
    text: "Заказать оформление",
    level: 2,
  });
  return headings;
}

export function buildCategoryToc(category: Category): TocHeading[] {
  const headings = [...extractBodyHeadings(category.body)];
  if (category.documents.length > 0) {
    headings.push({
      id: "dokumenty",
      text: "Необходимые документы",
      level: 2,
    });
  }
  if (hasFaq(category.faq)) {
    headings.push({
      id: "faq",
      text: "Часто задаваемые вопросы",
      level: 2,
    });
  }
  headings.push({
    id: "zakazat",
    text: "Бесплатная консультация",
    level: 2,
  });
  return headings;
}

export function buildArticleToc(article: Article): TocHeading[] {
  const headings = [...extractBodyHeadings(article.body)];
  if (hasFaq(article.faq)) {
    headings.push({
      id: "faq",
      text: "Часто задаваемые вопросы",
      level: 2,
    });
  }
  headings.push({
    id: "zakazat",
    text: "Нужна консультация?",
    level: 2,
  });
  return headings;
}
