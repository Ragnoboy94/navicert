import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import {
  articlesIndexPath,
  articlePagePath,
  articlePageUrl,
  articlesIndexUrl,
  getSiteUrl,
} from "@/lib/articles-routes";
import { isArticlePublished } from "@/lib/article-publish";
import {
  contentFiles,
  readContentFile,
  writeContentFile,
} from "@/lib/content";
import { isContentPublished } from "@/lib/content-publish";
import { notifySearchEngines } from "@/lib/search-indexing";
import type { Article, Category, Service } from "@/lib/types";

function revalidateSiteContent(file: string, data: unknown) {
  revalidatePath("/", "layout");
  revalidatePath("/uslugi");
  revalidatePath("/produkciya");
  revalidatePath(articlesIndexPath());
  revalidatePath("/privacy");
  revalidatePath("/feed.xml");
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");
  revalidatePath("/llms-full.txt");

  if (file === "services.json" && Array.isArray(data)) {
    for (const item of data) {
      if (item && typeof item === "object" && "slug" in item) {
        revalidatePath(`/uslugi/${String(item.slug)}`);
      }
    }
  }

  if (file === "categories.json" && Array.isArray(data)) {
    for (const item of data) {
      if (item && typeof item === "object" && "slug" in item) {
        revalidatePath(`/produkciya/${String(item.slug)}`);
      }
    }
  }

  if (file === "articles.json" && Array.isArray(data)) {
    for (const item of data) {
      if (item && typeof item === "object" && "slug" in item) {
        revalidatePath(articlePagePath(String(item.slug)));
      }
    }
  }
}

function slugItems<T extends { slug: string }>(
  data: unknown
): T[] {
  if (!Array.isArray(data)) return [];
  return data.filter(
    (item): item is T =>
      Boolean(item && typeof item === "object" && "slug" in item)
  );
}

/** IndexNow: пуш URL в Яндекс / Bing после сохранения контента. */
function notifySearchAfterSave(file: string, data: unknown) {
  if (file === "articles.json") {
    const urls = slugItems<Article>(data)
      .filter((article) => isArticlePublished(article))
      .map((article) => articlePageUrl(article.slug));
    urls.push(articlesIndexUrl());
    notifySearchEngines(urls);
    return;
  }

  const site = getSiteUrl();

  if (file === "services.json") {
    const urls = slugItems<Service>(data)
      .filter((service) => isContentPublished(service))
      .map((service) => `${site}/uslugi/${service.slug}`);
    urls.push(`${site}/uslugi`);
    notifySearchEngines(urls);
    return;
  }

  if (file === "categories.json") {
    const urls = slugItems<Category>(data)
      .filter((category) => isContentPublished(category))
      .map((category) => `${site}/produkciya/${category.slug}`);
    urls.push(`${site}/produkciya`);
    notifySearchEngines(urls);
  }
}

export async function GET(request: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const file = searchParams.get("file");

  if (!file) {
    return NextResponse.json({ files: contentFiles });
  }

  try {
    const data = readContentFile(file);
    return NextResponse.json({ file, data });
  } catch {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }
}

export async function PUT(request: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { file, data } = await request.json();
    if (!file || data === undefined) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }
    writeContentFile(file, data);
    revalidateSiteContent(file, data);
    notifySearchAfterSave(file, data);
    return NextResponse.json({ success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Save failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
