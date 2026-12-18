import { toast } from "sonner";
import { getErrorMessage } from "@/shared/api";

export const err = (e: unknown) => toast.error(getErrorMessage(e));

export const pill =
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[12.5px] font-semibold";

export interface CrewDraft {
  name: string;
  specialty: string;
  chief: string;
}

export const emptyCrew: CrewDraft = { name: "", specialty: "", chief: "" };

export const crewPayload = (d: CrewDraft) => ({
  name: d.name.trim(),
  specialty: d.specialty.trim(),
  chief: d.chief ? Number(d.chief) : null,
});

/** Число из Decimal-строки или числа; пустое — 0. */
export const n = (v: string | number | null | undefined) => {
  const x = Number(v ?? 0);
  return Number.isFinite(x) ? x : 0;
};

/** Количество без лишних нулей: 12,5. */
export const qty = (v: number) =>
  v.toLocaleString("ru-RU", { maximumFractionDigits: 3 }).replace(/\u00a0/g, " ");
