import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { cn } from "@/shared/lib/cn";
import { Card } from "@/shared/ui";

const STATUSES = [
  { code: "", label: "Все" },
  { code: "pending", label: "Ожидает" },
  { code: "sent", label: "Отправлено" },
  { code: "error", label: "Ошибка" },
  { code: "cancel", label: "Отменено" },
];

/**
 * Очередь обмена с 1С, как ops/onec.html у бэкенда. В REST API бэкенда очереди пока нет,
 * поэтому страница показывает пустую очередь и объясняет, что обмен идёт на стороне сервера.
 */
export function OnecPage() {
  const [status, setStatus] = useState("");
  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap gap-1.5">
        {STATUSES.map((s) => (
          <button
            key={s.code}
            type="button"
            onClick={() => setStatus(s.code)}
            className={cn(
              "min-h-8 cursor-pointer rounded-full border px-3 text-[13px] transition-colors",
              status === s.code
                ? "border-chip-on bg-chip-on font-semibold text-chip-on-ink"
                : "border-line bg-surface hover:bg-surface2",
            )}
          >
            {s.label}
          </button>
        ))}
      </div>
      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-surface2 text-left text-[12.5px] text-navy">
                {["#", "Событие", "Данные", "Статус"].map((h) => (
                  <th key={h} className="border-b border-line px-3 py-2.5 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center">
                  <RefreshCw size={26} className="mx-auto mb-2 text-field" />
                  <b className="block text-ink">Очередь пуста</b>
                  <span className="text-muted">
                    Здесь появятся документы, которые CRM отправляет в 1С.
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
