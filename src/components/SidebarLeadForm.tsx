"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";

const STICKY_TOP = 96;
const COLUMN_GAP = 12;
const BOTTOM_GAP = 16;

export function SidebarLeadForm({
  source,
  service,
  idPrefix = "side-",
}: {
  source: string;
  service: string;
  idPrefix?: string;
}) {
  const [compact, setCompact] = useState(false);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const formHeightRef = useRef(0);
  const titleId = useId();

  useEffect(() => {
    setMounted(true);
  }, []);

  useLayoutEffect(() => {
    const measure = () => {
      const form = formRef.current;
      if (form && form.offsetHeight > 0) {
        formHeightRef.current = form.offsetHeight;
      }
      const column = form?.parentElement ?? buttonRef.current?.parentElement;
      const toc = column?.querySelector("nav");
      const tocHeight = toc?.getBoundingClientRect().height ?? 0;
      const formHeight = formHeightRef.current;
      if (!formHeight || !tocHeight) return;

      const available = window.innerHeight - STICKY_TOP - BOTTOM_GAP;
      const needed = tocHeight + COLUMN_GAP + formHeight;
      setCompact(needed > available);
    };

    measure();
    window.addEventListener("resize", measure);
    const column =
      formRef.current?.parentElement ?? buttonRef.current?.parentElement;
    const toc = column?.querySelector("nav");
    const observer = toc ? new ResizeObserver(measure) : null;
    if (toc && observer) observer.observe(toc);
    return () => {
      window.removeEventListener("resize", measure);
      observer?.disconnect();
    };
  }, [compact]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      {!compact && (
        <div
          ref={formRef}
          className="rounded-2xl border border-border bg-white/95 p-3 shadow-sm backdrop-blur-md"
        >
          <p className="text-center text-base font-bold text-foreground">
            Оставьте заявку
          </p>
          <div className="mt-2.5">
            <ContactForm
              source={source}
              service={service}
              sidebar
              idPrefix={idPrefix}
            />
          </div>
        </div>
      )}

      {compact && (
        <button
          ref={buttonRef}
          type="button"
          onClick={() => setOpen(true)}
          className="btn-primary w-full px-4 py-3 text-sm shadow-lg"
        >
          Оставить заявку
        </button>
      )}

      {mounted &&
        open &&
        compact &&
        createPortal(
          <div
            className="fixed inset-0 flex items-center justify-center p-4"
            style={{ zIndex: 2147483646 }}
            onClick={() => setOpen(false)}
          >
            <div className="absolute inset-0 bg-primary-dark/50 backdrop-blur-sm" />
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="relative z-10 max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-border bg-white p-6 shadow-xl"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setOpen(false)}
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
                  sidebar
                  idPrefix="side-short-"
                />
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
