import type { ReactNode } from "react";

/** Пары «подпись — значение»; пустые значения пропускаются. */
export function InfoList({ items }: { items: [string, ReactNode][] }) {
  const shown = items.filter(([, v]) => v !== null && v !== undefined && v !== "" && v !== false);
  if (shown.length === 0) return <p className="text-sm text-muted">Дополнительных сведений нет.</p>;
  return (
    <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
      {shown.map(([label, value]) => (
        <div key={label}>
          <dt className="text-[12.5px] text-muted">{label}</dt>
          <dd className="mt-0.5 whitespace-pre-line">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
