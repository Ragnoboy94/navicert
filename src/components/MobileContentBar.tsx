"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { List, X } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import {
  TocLinks,
  scrollActiveTocLink,
  useActiveHeadingId,
} from "@/components/ContentToc";
import type { TocHeading } from "@/lib/content-toc";

function sectionsLabel(count: number): string {
  const n = Math.abs(count) % 100;
  const n1 = n % 10;
  if (n > 10 && n < 20) return `${count} разделов`;
  if (n1 === 1) return `${count} раздел`;
  if (n1 >= 2 && n1 <= 4) return `${count} раздела`;
  return `${count} разделов`;
}

export function MobileContentBar({
  headings,
  source,
  service,
}: {
  headings: TocHeading[];
  source: string;
  service: string;
}) {
  const activeId = useActiveHeadingId(headings);
  const [tocOpen, setTocOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!tocOpen) return;
    scrollActiveTocLink(listRef.current, activeId);
  }, [activeId, tocOpen]);

  useEffect(() => {
    if (!formOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFormOpen(false);
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [formOpen]);

  if (headings.length < 2) return null;

  return (
    <>
      <div className="sticky top-[4.5rem] z-30 mb-6 lg:hidden">
        <div className="rounded-2xl border border-border bg-white shadow-sm">
          <div className="flex items-center gap-2 p-2">
            <button
              type="button"
              onClick={() => setTocOpen((open) => !open)}
              aria-expanded={tocOpen}
              className="flex min-w-0 flex-1 items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-foreground"
            >
              <List className="h-4 w-4 shrink-0 text-primary" />
              <span className="truncate">Содержание</span>
              <span className="ml-auto shrink-0 text-xs font-normal text-muted">
                {sectionsLabel(headings.length)}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setFormOpen(true)}
              className="btn-primary shrink-0 px-4 py-2.5 text-sm"
            >
              Заявка
            </button>
          </div>
          {tocOpen && (
            <div
              ref={listRef}
              className="max-h-[min(50vh,20rem)] overflow-y-auto border-t border-border px-3 py-3"
            >
              <TocLinks
                headings={headings}
                activeId={activeId}
                onNavigate={() => setTocOpen(false)}
              />
            </div>
          )}
        </div>
      </div>

      {mounted &&
        formOpen &&
        createPortal(
          <div
            className="fixed inset-0 flex items-end justify-center p-0 sm:items-center sm:p-4 lg:hidden"
            style={{ zIndex: 2147483646 }}
            onClick={() => setFormOpen(false)}
          >
            <div className="absolute inset-0 bg-primary-dark/50 backdrop-blur-sm" />
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="relative z-10 max-h-[92vh] w-full overflow-y-auto rounded-t-2xl border border-border bg-white p-5 shadow-xl sm:max-w-md sm:rounded-2xl sm:p-6"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-muted transition hover:bg-accent-soft hover:text-foreground"
                aria-label="Закрыть"
              >
                <X className="h-5 w-5" />
              </button>
              <h2 id={titleId} className="pr-10 text-xl font-bold">
                Оставьте заявку
              </h2>
              <p className="mt-2 text-sm text-muted">
                Перезвоним и подскажем, какие документы нужны именно для вашей
                продукции.
              </p>
              <div className="mt-4">
                <ContactForm
                  source={source}
                  service={service}
                  idPrefix="mobile-bar-"
                />
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
