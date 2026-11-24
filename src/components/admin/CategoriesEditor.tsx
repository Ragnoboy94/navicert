"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ExternalLink, Plus, Trash2, Wand2 } from "lucide-react";
import type { Category } from "@/lib/types";
import {
  contentDraftStatusHint,
  draftFlagsBySlug,
  isContentPublished,
} from "@/lib/content-publish";
import {
  buildCategorySeo,
  normalizeSlugInput,
  sanitizeSlugTyping,
  uniqueSlug,
} from "@/lib/seo-content";
import { loadContent, saveContent } from "./api";
import { ArticleRichEditor } from "./ArticleRichEditor";
import { ContentFaqEditor } from "./ContentFaqEditor";
import { ImageUpload } from "./ImageUpload";
import { AdminCard, Field, TextInput, TextArea, SaveButton, useSaveStatus } from "./ui";

function emptyCategory(slug: string, title: string): Category {
  const description = "";
  return {
    slug,
    title,
    description,
    body: "",
    documents: ["Декларация соответствия ЕАЭС"],
    faq: [],
    draft: true,
    seo: buildCategorySeo(title, description),
  };
}

function categoryTabLabel(category: Category): string {
  const name = category.title || "Без названия";
  return isContentPublished(category) ? name : `черновик · ${name}`;
}

function saveButtonLabel(category: Category): string {
  return isContentPublished(category)
    ? "Сохранить и обновить на сайте"
    : "Сохранить черновик";
}

function migrateRecordKey(
  record: Record<string, boolean>,
  from: string,
  to: string
): Record<string, boolean> {
  if (from === to || !(from in record)) return record;
  const next = { ...record };
  next[to] = next[from];
  delete next[from];
  return next;
}

export function CategoriesEditor() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [seoManual, setSeoManual] = useState<Record<string, boolean>>({});
  const [savedDraft, setSavedDraft] = useState<Record<string, boolean>>({});
  const seoManualRef = useRef(seoManual);
  seoManualRef.current = seoManual;
  const { status, run } = useSaveStatus();

  useEffect(() => {
    loadContent<Category[]>("categories.json").then((data) => {
      setCategories(data);
      setSavedDraft(draftFlagsBySlug(data));
      if (data.length > 0) setOpenIndex(0);
    });
  }, []);

  function update(index: number, patch: Partial<Category>) {
    setCategories((prev) =>
      prev.map((c, i) => (i === index ? { ...c, ...patch } : c))
    );
  }

  function updateTitle(index: number, title: string) {
    setCategories((prev) => {
      const cat = prev[index];
      const patch: Partial<Category> = { title };
      if (!seoManualRef.current[cat.slug]) {
        patch.seo = buildCategorySeo(title, cat.description);
      }
      return prev.map((c, i) => (i === index ? { ...c, ...patch } : c));
    });
  }

  function commitSlug(index: number, nextSlug: string) {
    let from = "";
    setCategories((prev) => {
      from = prev[index].slug;
      if (from === nextSlug) return prev;
      return prev.map((c, i) => (i === index ? { ...c, slug: nextSlug } : c));
    });
    if (!from || from === nextSlug) return;
    setSeoManual((m) => migrateRecordKey(m, from, nextSlug));
    setSavedDraft((m) => migrateRecordKey(m, from, nextSlug));
  }

  function updateSlug(index: number, raw: string) {
    commitSlug(index, sanitizeSlugTyping(raw));
  }

  function finishSlug(index: number) {
    const cat = categories[index];
    if (!cat) return;
    commitSlug(index, normalizeSlugInput(cat.slug, "kategoriya"));
  }

  function slugFromTitle(index: number) {
    const cat = categories[index];
    if (!cat) return;
    const otherSlugs = categories.filter((_, i) => i !== index).map((c) => c.slug);
    commitSlug(
      index,
      uniqueSlug(cat.title || "kategoriya", otherSlugs, "kategoriya")
    );
  }

  function updateDescription(index: number, description: string) {
    setCategories((prev) => {
      const cat = prev[index];
      const patch: Partial<Category> = { description };
      if (!seoManualRef.current[cat.slug]) {
        patch.seo = buildCategorySeo(cat.title, description);
      }
      return prev.map((c, i) => (i === index ? { ...c, ...patch } : c));
    });
  }

  function updateSeo(index: number, key: "title" | "description", value: string) {
    let slug = "";
    setCategories((prev) => {
      slug = prev[index].slug;
      return prev.map((c, i) =>
        i === index ? { ...c, seo: { ...c.seo, [key]: value } } : c
      );
    });
    setSeoManual((m) => ({ ...m, [slug]: true }));
  }

  function resetSeo(index: number) {
    let slug = "";
    setCategories((prev) => {
      const cat = prev[index];
      slug = cat.slug;
      return prev.map((c, i) =>
        i === index
          ? { ...c, seo: buildCategorySeo(cat.title, cat.description) }
          : c
      );
    });
    setSeoManual((m) => ({ ...m, [slug]: false }));
  }

  function updateDocument(catIndex: number, docIndex: number, value: string) {
    setCategories((prev) => {
      const docs = [...prev[catIndex].documents];
      docs[docIndex] = value;
      return prev.map((c, i) => (i === catIndex ? { ...c, documents: docs } : c));
    });
  }

  function addDocument(catIndex: number) {
    setCategories((prev) =>
      prev.map((c, i) =>
        i === catIndex ? { ...c, documents: [...c.documents, ""] } : c
      )
    );
  }

  function removeDocument(catIndex: number, docIndex: number) {
    setCategories((prev) =>
      prev.map((c, i) =>
        i === catIndex
          ? { ...c, documents: c.documents.filter((_, j) => j !== docIndex) }
          : c
      )
    );
  }

  function addCategory() {
    setCategories((prev) => {
      const title = "Новая категория";
      const slug = uniqueSlug(
        title,
        prev.map((c) => c.slug)
      );
      setOpenIndex(prev.length);
      return [...prev, emptyCategory(slug, title)];
    });
  }

  function removeCategory(index: number) {
    const cat = categories[index];
    const label = isContentPublished(cat) ? "категорию" : "черновик";
    if (
      !confirm(
        `Удалить ${label} «${cat.title}»? Страница /produkciya/${cat.slug} перестанет работать.`
      )
    ) {
      return;
    }

    setCategories((prev) => prev.filter((_, i) => i !== index));
    setOpenIndex((current) => {
      if (current === null) return null;
      if (current === index) return Math.max(0, index - 1);
      if (current > index) return current - 1;
      return current;
    });
    setSeoManual((m) => {
      const copy = { ...m };
      delete copy[cat.slug];
      return copy;
    });
    setSavedDraft((m) => {
      const copy = { ...m };
      delete copy[cat.slug];
      return copy;
    });
  }

  async function save() {
    if (categories.some((c) => !c.title.trim())) {
      alert("У каждой категории должно быть название.");
      return;
    }
    const normalized = categories.map((c) => ({
      ...c,
      slug: normalizeSlugInput(c.slug, "kategoriya"),
    }));
    const slugs = normalized.map((c) => c.slug);
    if (slugs.length !== new Set(slugs).size) {
      alert("Есть повторяющиеся адреса. Проверьте адреса страниц.");
      return;
    }
    await run(async () => {
      await saveContent("categories.json", normalized);
      setCategories(normalized);
      setSavedDraft(draftFlagsBySlug(normalized));
    });
  }

  if (categories.length === 0 && status === "idle") {
    return <p className="text-muted">Загрузка…</p>;
  }

  const cat = openIndex !== null ? categories[openIndex] : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          Новые категории — черновики. Снимите «Черновик» и сохраните, чтобы
          опубликовать. SEO можно править вручную.
        </p>
        <button type="button" onClick={addCategory} className="btn-primary gap-2 px-4 py-2 text-sm">
          <Plus className="h-4 w-4" />
          Добавить категорию
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((item, index) => (
          <button
            key={`${index}-${item.slug}`}
            type="button"
            onClick={() => setOpenIndex(index)}
            className={`rounded-full px-3 py-1.5 text-sm transition ${
              openIndex === index
                ? "bg-primary text-white"
                : "border border-border bg-white text-muted hover:border-primary/30"
            }`}
          >
            {categoryTabLabel(item)}
          </button>
        ))}
      </div>

      {cat && openIndex !== null && (() => {
        const savedAsDraft = savedDraft[cat.slug] ?? true;
        const livePublished = savedAsDraft === false;
        const publishHint = contentDraftStatusHint(
          Boolean(cat.draft),
          savedAsDraft
        );
        return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-primary-dark">
              {cat.title || "Новая категория"}
            </h2>
            <div className="flex flex-wrap items-center gap-3">
              {livePublished && (
                <Link
                  href={`/produkciya/${cat.slug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
                >
                  Открыть на сайте
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              )}
              <button
                type="button"
                onClick={() => removeCategory(openIndex)}
                className="inline-flex items-center gap-1 text-sm text-red-600 hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Удалить
              </button>
            </div>
          </div>

          <AdminCard>
            <div className="grid gap-4">
              <p className={`rounded-xl border px-4 py-3 text-sm leading-relaxed ${publishHint.tone}`}>
                {publishHint.text}
              </p>
              <label className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-xl border border-border bg-background px-4 py-3 text-sm">
                <input
                  type="checkbox"
                  checked={Boolean(cat.draft)}
                  onChange={(e) =>
                    update(openIndex, { draft: e.target.checked })
                  }
                  className="h-4 w-4 shrink-0 rounded border-border text-primary"
                />
                <span>Черновик</span>
              </label>
              <Field label="Название категории">
                <TextInput
                  value={cat.title}
                  onChange={(e) => updateTitle(openIndex, e.target.value)}
                />
              </Field>
              <Field
                label="Адрес страницы"
                hint="Задаётся отдельно от названия. Только латиница, цифры и дефис."
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 items-center overflow-hidden rounded-xl border border-border bg-background">
                    <span className="shrink-0 border-r border-border bg-muted/20 px-3 py-3 text-sm text-muted">
                      /produkciya/
                    </span>
                    <TextInput
                      value={cat.slug}
                      onChange={(e) => updateSlug(openIndex, e.target.value)}
                      onBlur={() => finishSlug(openIndex)}
                      className="rounded-none border-0"
                      placeholder="adres-stranicy"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => slugFromTitle(openIndex)}
                    className="btn-ghost gap-2 px-3 py-2 text-sm whitespace-nowrap"
                  >
                    <Wand2 className="h-4 w-4" />
                    Из названия
                  </button>
                </div>
              </Field>
              <Field
                label="Короткое описание"
                hint="Под заголовком на странице и в списках. Влияет на SEO-описание."
              >
                <TextArea
                  value={cat.description}
                  onChange={(e) => updateDescription(openIndex, e.target.value)}
                  className="min-h-[80px]"
                />
              </Field>
              <Field
                label="Фото в списке продукции"
                hint="Показывается только на /produkciya в карточке категории, не на самой странице категории."
              >
                <ImageUpload
                  value={cat.image}
                  onChange={(url) => update(openIndex, { image: url })}
                  name={`category-${cat.slug}`}
                  folder="uploads"
                />
              </Field>
              <div>
                <span className="mb-1.5 block text-sm font-medium text-foreground">
                  Основной текст страницы
                </span>
                <p className="mb-2 text-xs text-muted">
                  Как в статьях: заголовки, списки, ссылки и фото.
                </p>
                <ArticleRichEditor
                  key={cat.slug}
                  value={cat.body || ""}
                  onChange={(body) => update(openIndex, { body })}
                  slug={cat.slug}
                  folder="uploads"
                />
              </div>
            </div>
          </AdminCard>

          <AdminCard title="SEO">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-muted">
                {seoManual[cat.slug]
                  ? "Ручной режим — поля не меняются при правке названия."
                  : "Обновляется автоматически из названия и короткого описания."}
              </p>
              <button
                type="button"
                onClick={() => resetSeo(openIndex)}
                className="btn-ghost gap-2 px-3 py-1.5 text-sm"
              >
                <Wand2 className="h-4 w-4" />
                Подтянуть из названия
              </button>
            </div>
            <div className="grid gap-4">
              <Field label="Заголовок в Google / Яндекс">
                <TextInput
                  value={cat.seo.title}
                  onChange={(e) => updateSeo(openIndex, "title", e.target.value)}
                />
              </Field>
              <Field label="Описание в поиске">
                <TextArea
                  value={cat.seo.description}
                  onChange={(e) => updateSeo(openIndex, "description", e.target.value)}
                  className="min-h-[80px]"
                />
              </Field>
            </div>
          </AdminCard>

          <AdminCard title="Необходимые документы">
            <p className="mb-4 text-sm text-muted">
              Карточки со значком под основным текстом. Можно указать цену:{" "}
              <code className="rounded bg-background px-1">
                Декларация ЕАЭС — от 15 000 ₽
              </code>
            </p>
            <div className="space-y-2">
              {cat.documents.map((doc, docIndex) => (
                <div key={docIndex} className="flex gap-2">
                  <TextInput
                    value={doc}
                    onChange={(e) => updateDocument(openIndex, docIndex, e.target.value)}
                    className="flex-1"
                  />
                  <button
                    type="button"
                    onClick={() => removeDocument(openIndex, docIndex)}
                    className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => addDocument(openIndex)}
                className="btn-ghost gap-2 px-4 py-2 text-sm"
              >
                <Plus className="h-4 w-4" />
                Добавить документ
              </button>
            </div>
          </AdminCard>

          <ContentFaqEditor
            items={cat.faq || []}
            onChange={(faq) => update(openIndex, { faq })}
          />

          <SaveButton
            onClick={save}
            status={status}
            label={saveButtonLabel(cat)}
          />
        </div>
        );
      })()}
    </div>
  );
}
