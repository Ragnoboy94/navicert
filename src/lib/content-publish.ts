/** Черновик скрыт с сайта, sitemap и IndexNow (как у статей). */
export function isContentPublished(item: { draft?: boolean }): boolean {
  return !item.draft;
}

/** Подсказка статуса с учётом несохранённых изменений галочки «Черновик». */
export function contentDraftStatusHint(
  draft: boolean,
  savedAsDraft: boolean
): { tone: string; text: string } {
  const dirty = draft !== savedAsDraft;

  if (draft) {
    if (dirty) {
      return {
        tone: "border-amber-200 bg-amber-50 text-amber-950",
        text: "После сохранения станет черновиком и скроется с сайта.",
      };
    }
    return {
      tone: "border-amber-200 bg-amber-50 text-amber-950",
      text: "Черновик — скрыта с сайта. Снимите галочку «Черновик» и сохраните.",
    };
  }

  if (dirty) {
    return {
      tone: "border-sky-200 bg-sky-50 text-sky-950",
      text: "После сохранения появится на сайте.",
    };
  }

  return {
    tone: "border-green-200 bg-green-50 text-green-950",
    text: "Опубликована на сайте.",
  };
}

export function draftFlagsBySlug(
  items: { slug: string; draft?: boolean }[]
): Record<string, boolean> {
  return Object.fromEntries(items.map((item) => [item.slug, Boolean(item.draft)]));
}
