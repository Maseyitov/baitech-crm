import { useState } from "react";
import { projectQueries } from "@/entities/project";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";

const EMPTY: ListFilter = { q: "", project: "", status: "" };

/** Черновик фильтра и применённый — как форма GET у бэкенда («Найти»). */
export function useListFilter() {
  const [draft, setDraft] = useState<ListFilter>(EMPTY);
  const [applied, setApplied] = useState<ListFilter>(EMPTY);
  const test = (row: { project: number; status?: string }, text: (string | null | undefined)[]) => {
    const q = applied.q.trim().toLowerCase();
    return (
      (!applied.project || String(row.project) === applied.project) &&
      (!applied.status || row.status === applied.status) &&
      (!q || text.some((t) => (t ?? "").toLowerCase().includes(q)))
    );
  };
  return { draft, setDraft, apply: () => setApplied(draft), test };
}

export interface ListFilter {
  q: string;
  project: string;
  status: string;
}

/** Все объекты: имя по номеру. */
export function useProjects() {
  const list = projectQueries.useList({ ...LOOKUP_PAGE, ordering: "name" }).data?.results ?? [];
  const byId = new Map(list.map((p) => [p.id, p]));
  return { list, byId, name: (id: number | null | undefined) => (id ? byId.get(id)?.name : "") };
}

export const linkCls = "font-semibold text-accent-line hover:text-green";
