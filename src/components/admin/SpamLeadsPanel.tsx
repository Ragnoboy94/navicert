"use client";

import { useEffect, useState } from "react";
import {
  RefreshCw,
  Phone,
  Mail,
  MessageSquare,
  Calendar,
  Building2,
} from "lucide-react";
import type { SpamLead } from "@/lib/types";
import { loadSpamLeads } from "./api";
import { AdminCard } from "./ui";

function sourceLabel(source: string) {
  if (source === "homepage") return "Главная";
  if (source === "kalkulyator" || source === "yandex-direct") {
    return "Калькулятор";
  }
  if (source === "chat") return "Чат";
  if (source === "local-seed") return "Тест";
  if (source === "uslugi") return "Услуги";
  return source || "Сайт";
}

export function SpamLeadsPanel() {
  const [spam, setSpam] = useState<SpamLead[]>([]);
  const [loading, setLoading] = useState(true);

  async function refresh() {
    setLoading(true);
    setSpam(await loadSpamLeads());
    setLoading(false);
  }

  useEffect(() => {
    refresh();
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">Заявки, пришедшие от ботов.</p>
        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          className="btn-ghost gap-2 px-4 py-2 text-sm"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Обновить
        </button>
      </div>

      {spam.length === 0 ? (
        <AdminCard>
          <p className="py-8 text-center text-muted">
            Пока пусто — подозрительных заявок ещё не было.
          </p>
        </AdminCard>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {spam.map((item) => (
            <AdminCard key={item.id} className="!p-4 ring-1 ring-amber-200/80">
              <div className="mb-2 space-y-1">
                <p className="truncate text-base font-bold text-primary-dark">
                  {item.name || "—"}
                </p>
                <p className="inline-flex items-center gap-1 text-xs text-muted">
                  <Calendar className="h-3.5 w-3.5 shrink-0" />
                  {new Date(item.createdAt).toLocaleString("ru-RU")}
                </p>
                <p className="text-xs text-muted">
                  {sourceLabel(item.source || "")}
                  {item.clientIp ? ` · IP ${item.clientIp}` : ""}
                </p>
                <p className="flex items-start gap-1.5 rounded-lg bg-amber-50 px-2 py-1.5 text-xs font-medium text-amber-900">
                  <Building2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span className="break-all">{item.company}</span>
                </p>
              </div>
              <div className="space-y-1.5 text-sm">
                {item.phone ? (
                  <p className="flex items-center gap-2 text-muted">
                    <Phone className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{item.phone}</span>
                  </p>
                ) : null}
                {item.email ? (
                  <p className="flex items-center gap-2 text-muted">
                    <Mail className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{item.email}</span>
                  </p>
                ) : null}
                {item.message ? (
                  <p className="line-clamp-3 flex gap-2 rounded-lg bg-background p-2 text-xs text-muted">
                    <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{item.message}</span>
                  </p>
                ) : null}
              </div>
            </AdminCard>
          ))}
        </div>
      )}
    </div>
  );
}
