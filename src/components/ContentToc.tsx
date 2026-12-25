"use client";

import { useEffect, useRef, useState } from "react";
import type { TocHeading } from "@/lib/content-toc";

export function TocLinks({
  headings,
  activeId,
  onNavigate,
}: {
  headings: TocHeading[];
  activeId: string;
  onNavigate?: () => void;
}) {
  return (
    <ol className="space-y-0.5">
      {headings.map((heading) => {
        const active = heading.id === activeId;
        return (
          <li key={heading.id}>
            <a
              href={`#${heading.id}`}
              onClick={onNavigate}
              className={`block rounded-lg py-1 leading-snug transition ${
                heading.level === 3 ? "pl-3 text-[13px]" : "text-sm"
              } ${
                active
                  ? "bg-accent-soft font-medium text-primary"
                  : "text-muted hover:bg-accent-soft/50 hover:text-foreground"
              }`}
            >
              {heading.text}
            </a>
          </li>
        );
      })}
    </ol>
  );
}

/** Какой раздел сейчас «текущий»: последний заголовок, ушедший выше линии под шапкой. */
export function resolveActiveHeadingId(ids: string[]): string {
  const marker = 120;
  let current = ids[0] ?? "";
  for (const id of ids) {
    const el = document.getElementById(id);
    if (!el) continue;
    if (el.getBoundingClientRect().top <= marker) current = id;
    else break;
  }
  return current;
}

export function useActiveHeadingId(headings: TocHeading[]): string {
  const [activeId, setActiveId] = useState(headings[0]?.id ?? "");

  useEffect(() => {
    const ids = headings.map((heading) => heading.id);
    if (ids.length === 0) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const next = resolveActiveHeadingId(ids);
      setActiveId((prev) => (prev === next ? prev : next));
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [headings]);

  return activeId;
}

/** Прокручивает только список содержания, страницу не трогает. */
export function scrollActiveTocLink(
  container: HTMLElement | null,
  activeId: string
) {
  if (!container || !activeId) return;
  const link = container.querySelector<HTMLElement>(
    `a[href="#${CSS.escape(activeId)}"]`
  );
  if (!link) return;
  const top = link.offsetTop;
  const bottom = top + link.offsetHeight;
  if (top < container.scrollTop) {
    container.scrollTop = top;
  } else if (bottom > container.scrollTop + container.clientHeight) {
    container.scrollTop = bottom - container.clientHeight;
  }
}

export function ContentToc({
  headings,
  variant,
}: {
  headings: TocHeading[];
  variant: "sidebar";
}) {
  const activeId = useActiveHeadingId(headings);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollActiveTocLink(listRef.current, activeId);
  }, [activeId]);

  if (headings.length < 2) return null;

  return (
    <nav
      aria-label="Содержание"
      className="flex shrink-0 flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-sm"
      style={{ maxHeight: "min(34vh, 15rem)" }}
    >
      <p className="shrink-0 border-b border-border bg-white px-3 py-2.5 text-xs font-semibold uppercase tracking-wide text-muted">
        Содержание
      </p>
      <div ref={listRef} className="min-h-0 overflow-y-auto px-3 py-2">
        <TocLinks headings={headings} activeId={activeId} />
      </div>
    </nav>
  );
}
