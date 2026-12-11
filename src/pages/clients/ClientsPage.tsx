import { useDeferredValue, useState } from "react";
import { Search } from "lucide-react";
import { clientStatusLabels, useClients, type ClientStatus } from "@/entities/client";
import { ClientsTable } from "@/widgets/clients-table";
import { Input } from "@/shared/ui";

export function ClientsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ClientStatus | "">("");
  const deferredSearch = useDeferredValue(search);
  const { data, isPending, isError, refetch } = useClients({
    search: deferredSearch || undefined,
    status: status || undefined,
  });

  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Клиенты</h1>

      <div className="flex flex-wrap gap-3">
        <div className="relative w-72">
          <Search size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Имя, email или телефон"
            aria-label="Поиск клиентов"
            className="pl-9"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as ClientStatus | "")}
          aria-label="Статус"
          className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
        >
          <option value="">Все статусы</option>
          {Object.entries(clientStatusLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {isPending ? (
        <p className="text-sm text-slate-500">Загружаем клиентов…</p>
      ) : isError ? (
        <p className="text-sm text-danger">
          Не удалось загрузить клиентов.{" "}
          <button onClick={() => refetch()} className="underline">
            Повторить
          </button>
        </p>
      ) : data.length === 0 ? (
        <p className="text-sm text-slate-500">
          Клиентов не найдено. Измените фильтры или добавьте первого клиента.
        </p>
      ) : (
        <ClientsTable data={data} />
      )}
    </section>
  );
}
