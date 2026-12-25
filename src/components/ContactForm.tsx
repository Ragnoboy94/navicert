"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Send, Loader2, CheckCircle } from "lucide-react";
import { PhoneInput } from "./PhoneInput";
import {
  isValidRuPhone,
  normalizeRuPhone,
  validateLeadEmail,
  validateLeadName,
} from "@/lib/phone";
import type { QuizOutcome, QuizResult } from "@/lib/types";

interface ContactFormProps {
  source?: string;
  service?: string;
  /** Префикс id полей — если на странице две формы */
  idPrefix?: string;
  compact?: boolean;
  /** Узкая колонка справа: короткие поля и кнопка на всю ширину */
  sidebar?: boolean;
  darkLabels?: boolean;
  /** Скрыть поле e-mail и подставить значение по умолчанию (быстрый заказ) */
  hideEmail?: boolean;
  defaultEmail?: string;
  /** @deprecated используйте quizOutcome */
  quizResult?: QuizResult | null;
  /** Итог квиза: путь всегда уходит в заявку скрыто, в поле — default/свой текст */
  quizOutcome?: QuizOutcome | null;
}

/** Текст в поле для пользователя: результат квиза (в т.ч. default), без служебного пути */
function visibleMessageFromQuiz(
  outcome: QuizOutcome | null | undefined,
  legacy: QuizResult | null | undefined
): string {
  const result = outcome?.result ?? legacy;
  if (!result) return "";
  return [result.title, result.description].filter(Boolean).join("\n");
}

/** В заявку: комментарий пользователя + путь квиза (для админки) */
function messageForLead(
  visible: string,
  outcome: QuizOutcome | null | undefined
): string {
  const text = visible.trim();
  if (outcome?.path) {
    const pathLine = `Путь: ${outcome.path}`;
    return text ? `${text}\n\n${pathLine}` : pathLine;
  }
  return text;
}

export function ContactForm({
  source = "website",
  service,
  compact = false,
  sidebar = false,
  idPrefix = "",
  darkLabels = false,
  hideEmail = false,
  defaultEmail = "",
  quizResult = null,
  quizOutcome = null,
}: ContactFormProps) {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle"
  );
  const [error, setError] = useState("");
  const [nameError, setNameError] = useState("");
  const [phoneKey, setPhoneKey] = useState(0);
  const [formOpenedAt] = useState(() => Date.now());
  const [message, setMessage] = useState("");

  const activeOutcome = quizOutcome;
  const activeResult = activeOutcome?.result ?? quizResult;
  const resolvedService = service || activeResult?.title || "";

  useEffect(() => {
    const next = visibleMessageFromQuiz(activeOutcome, quizResult);
    if (!next) {
      setMessage("");
      return;
    }
    setMessage((prev) => {
      if (!prev.trim()) return next;
      if (activeResult && prev.startsWith(activeResult.title)) return next;
      return prev;
    });
  }, [activeOutcome, activeResult, quizResult]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    setError("");
    setNameError("");

    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const phoneRaw = String(data.get("phone") || "");
    const email = String(data.get("email") || "").trim();
    const messageValue = messageForLead(
      String(data.get("message") || message || ""),
      activeOutcome
    );
    const consent = data.get("consent");

    if (consent !== "on") {
      setError("Примите политику конфиденциальности");
      setStatus("error");
      return;
    }

    if (!validateLeadName(name)) {
      setNameError("Укажите имя (минимум 2 буквы)");
      setStatus("error");
      return;
    }

    const phone = normalizeRuPhone(phoneRaw);
    if (!phone || !isValidRuPhone(phoneRaw)) {
      setError("Укажите корректный номер телефона");
      setStatus("error");
      return;
    }

    if (!validateLeadEmail(email)) {
      setError("Укажите корректный e-mail");
      setStatus("error");
      return;
    }

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email: email || undefined,
          message: messageValue || undefined,
          service: resolvedService || data.get("service") || undefined,
          source,
          consent: true,
          clientTimezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          company: String(data.get("company") || ""),
          formOpenedAt,
        }),
      });

      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.error || "Ошибка отправки");
      }

      setStatus("success");
      form.reset();
      setMessage("");
      setPhoneKey((k) => k + 1);
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Ошибка отправки");
    }
  }

  const labelClass = sidebar
    ? "sr-only"
    : darkLabels
      ? "mb-1 block text-sm font-medium text-blue-100"
      : "mb-1 block text-sm font-medium text-foreground";
  const fieldClass = sidebar ? "input-field px-3 py-2.5 text-sm" : "input-field";

  if (status === "success") {
    return (
      <div
        className={`flex flex-col items-center gap-3 rounded-2xl bg-green-50 text-center ${
          sidebar ? "p-4" : "p-8"
        }`}
      >
        <CheckCircle className={`text-green-600 ${sidebar ? "h-8 w-8" : "h-12 w-12"}`} />
        <p className={`font-semibold text-green-800 ${sidebar ? "text-base" : "text-lg"}`}>
          Заявка отправлена!
        </p>
        <p className="text-sm text-green-700">
          Мы свяжемся с вами в ближайшее время.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-2 text-sm text-green-700 underline"
        >
          Отправить ещё одну
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`relative ${sidebar ? "space-y-2" : "space-y-4"}`}
      noValidate
    >
      <div
        className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
        aria-hidden
      >
        <label htmlFor={`${idPrefix}company`}>Компания</label>
        <input
          id={`${idPrefix}company`}
          name="company"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {resolvedService ? (
        <input type="hidden" name="service" value={resolvedService} />
      ) : null}

      <div
        className={
          sidebar ? "space-y-2" : compact ? "space-y-3" : "grid gap-4 sm:grid-cols-2"
        }
      >
        <div>
          <label htmlFor={`${idPrefix}name`} className={labelClass}>
            Имя <span className="text-red-500">*</span>
          </label>
          <input
            id={`${idPrefix}name`}
            name="name"
            required
            minLength={2}
            maxLength={80}
            placeholder="Ваше имя"
            className={`${fieldClass}${nameError ? " border-red-500 ring-1 ring-red-500/30" : ""}`}
            onChange={() => nameError && setNameError("")}
          />
          {nameError && (
            <p className="mt-1 text-xs text-red-600">{nameError}</p>
          )}
        </div>
        <div>
          <label htmlFor={`${idPrefix}phone`} className={labelClass}>
            Телефон <span className="text-red-500">*</span>
          </label>
          <PhoneInput
            key={phoneKey}
            id={`${idPrefix}phone`}
            name="phone"
            className={fieldClass}
          />
        </div>
      </div>

      {hideEmail ? (
        <input type="hidden" name="email" value={defaultEmail} />
      ) : !compact || sidebar ? (
        <div>
          <label htmlFor={`${idPrefix}email`} className={labelClass}>
            E-mail
          </label>
          <input
            id={`${idPrefix}email`}
            name="email"
            type="email"
            placeholder={sidebar ? "Ваша почта" : "email@example.com"}
            className={fieldClass}
          />
        </div>
      ) : null}

      {!compact && !sidebar && !service && (
        <div>
          <label htmlFor={`${idPrefix}message`} className={labelClass}>
            {activeResult || activeOutcome
              ? "Комментарий к расчёту"
              : "Сообщение"}
          </label>
          <textarea
            id={`${idPrefix}message`}
            name="message"
            rows={3}
            maxLength={2000}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={
              activeResult || activeOutcome
                ? "Можно уточнить продукцию или сроки"
                : "Опишите продукцию или задайте вопрос"
            }
            className="input-field resize-none"
          />
        </div>
      )}

      <label
        className={`flex items-start gap-2 text-muted ${
          sidebar ? "text-[11px] leading-snug" : "text-sm"
        }`}
      >
        <input
          type="checkbox"
          name="consent"
          required
          className="mt-0.5 rounded"
        />
        <span>
          Я принимаю{" "}
          <Link href="/privacy" className="text-primary underline">
            политику конфиденциальности
          </Link>
        </span>
      </label>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={status === "loading"}
        className={`btn-primary w-full px-6 text-sm disabled:opacity-60 ${
          sidebar ? "py-2.5" : "py-3 sm:w-auto"
        }`}
      >
        {status === "loading" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Отправка...
          </>
        ) : sidebar ? (
          "Отправить"
        ) : (
          <>
            <Send className="h-4 w-4" />
            Отправить заявку
          </>
        )}
      </button>
    </form>
  );
}
