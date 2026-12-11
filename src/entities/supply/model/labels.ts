import type { BadgeTone } from "@/shared/ui";
import { subQty } from "@/shared/lib/qty";
import type { Delivery, SupplyRequest } from "./types";

export const fundingKinds = [
  { code: "company", label: "За счёт компании" },
  { code: "client", label: "За счёт заказчика" },
  { code: "advance", label: "Из аванса заказчика" },
  { code: "other", label: "Иное" },
];

/** Состояние заявки из флагов cancelled и approved. */
export const requestState = (r: Pick<SupplyRequest, "approved" | "cancelled">) =>
  r.cancelled
    ? { label: "Отменена", tone: "neutral" as BadgeTone }
    : r.approved
      ? { label: "Согласована", tone: "ok" as BadgeTone }
      : { label: "На согласовании", tone: "warn" as BadgeTone };

/** Не хватает = отгружено − принято − брак. */
export const shortage = (d: Delivery) =>
  subQty(subQty(d.quantity, d.received ?? "0"), d.defect ?? "0");
