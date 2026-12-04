"use client";

import { useEffect, useState } from "react";
import { List } from "lucide-react";
import type { TocHeading } from "@/lib/content-toc";

function TocLinks({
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

/** 1 раздел, 2 раздела, 5 разделов, 21 раздел… */
function sectionsLabel(count: number): string {
  const n = Math.abs(count) % 100;
  const n1 = n % 10;
  if (n > 10 && n < 20) return `${count} разделов`;
  if (n1 === 1) return `${count} раздел`;
  if (n1 >= 2 && n1 <= 4) return `${count} раздела`;
  return `${count} разделов`;
}

/** Какой раздел сейчас «текущий»: последний заголовок, ушедший выше линии под шапкой. */
function resolveActiveHeadingId(ids: string[]): string {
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

export function ContentToc({
  headings,
  variant,
}: {
  headings: TocHeading[];
  variant: "mobile" | "sidebar";
}) {
  const [activeId, setActiveId] = useState(headings[0]?.id ?? "");
  const [open, setOpen] = useState(false);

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

  if (headings.length < 2) return null;

  if (variant === "mobile") {
    return (
      <details
        open={open}
        onToggle={(event) => setOpen(event.currentTarget.open)}
        className="sticky top-[4.5rem] z-30 mb-8 rounded-2xl border border-border bg-white/95 shadow-sm backdrop-blur-md lg:hidden"
      >
        <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-sm font-semibold text-foreground marker:content-none [&::-webkit-details-marker]:hidden">
          <List className="h-4 w-4 shrink-0 text-primary" />
          Содержание
          <span className="ml-auto text-xs font-normal text-muted">
            {sectionsLabel(headings.length)}
          </span>
        </summary>
        <div className="max-h-[min(60vh,22rem)] overflow-y-auto border-t border-border px-3 py-3">
          <TocLinks
            headings={headings}
            activeId={activeId}
            onNavigate={() => setOpen(false)}
          />
        </div>
      </details>
    );
  }

  return (
    <nav
      aria-label="Содержание"
      className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-2xl border border-border bg-white/95 p-4 shadow-sm backdrop-blur-md"
    >
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">
        Содержание
      </p>
      <TocLinks headings={headings} activeId={activeId} />
    </nav>
  );
}
