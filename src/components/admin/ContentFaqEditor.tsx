"use client";

import { Plus, Trash2 } from "lucide-react";
import type { FaqItem } from "@/lib/types";
import { AdminCard, Field, TextInput, TextArea } from "./ui";

export function ContentFaqEditor({
  items,
  onChange,
}: {
  items: FaqItem[];
  onChange: (items: FaqItem[]) => void;
}) {
  const list = items || [];

  function update(index: number, patch: Partial<FaqItem>) {
    onChange(list.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function add() {
    onChange([...list, { question: "", answer: "" }]);
  }

  function remove(index: number) {
    onChange(list.filter((_, i) => i !== index));
  }

  return (
    <AdminCard title="Часто задаваемые вопросы">
      <p className="mb-2 text-xs text-muted">
        Аккордеон на странице. Пустые вопросы не показываются.
      </p>
      <div className="space-y-2">
        {list.map((item, index) => (
          <div
            key={index}
            className="rounded-xl border border-border bg-background/60 px-3 py-2.5"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-primary">
                Вопрос {index + 1}
              </span>
              <button
                type="button"
                onClick={() => remove(index)}
                className="rounded-lg p-1.5 text-muted hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="grid gap-2">
              <Field label="Вопрос">
                <TextInput
                  value={item.question}
                  onChange={(e) => update(index, { question: e.target.value })}
                />
              </Field>
              <Field label="Ответ">
                <TextArea
                  value={item.answer}
                  onChange={(e) => update(index, { answer: e.target.value })}
                  rows={2}
                  className="min-h-0"
                />
              </Field>
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={add}
          className="btn-ghost gap-2 px-3 py-1.5 text-sm"
        >
          <Plus className="h-4 w-4" />
          Добавить вопрос
        </button>
      </div>
    </AdminCard>
  );
}
