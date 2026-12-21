import { usePermission } from "@/entities/session";
import type { Option } from "@/entities/meta";
import { clientQueries, leadQueries, offerQueries } from "./api";

const BIG = { page_size: 500 };

/** Списки для выпадающих полей и подписей. Без права sales.view — undefined. */
export function useClientOptions(): Option[] | undefined {
  const can = usePermission("sales.view");
  const { data } = clientQueries.useList({ ...BIG, ordering: "name" }, { enabled: can });
  return can
    ? (data?.results.map((c) => ({ code: String(c.id), label: c.name })) ?? [])
    : undefined;
}

export function useLeadOptions(): Option[] | undefined {
  const can = usePermission("sales.view");
  const { data } = leadQueries.useList({ ...BIG, ordering: "-lead_date" }, { enabled: can });
  return can
    ? (data?.results.map((l) => ({ code: String(l.id), label: l.title })) ?? [])
    : undefined;
}

export function useOfferOptions(): Option[] | undefined {
  const can = usePermission("sales.view");
  const { data } = offerQueries.useList({ ...BIG, ordering: "-created_at" }, { enabled: can });
  return can
    ? (data?.results.map((o) => ({
        code: String(o.id),
        label: `${o.number} v${o.version} — ${o.title}`,
      })) ?? [])
    : undefined;
}
