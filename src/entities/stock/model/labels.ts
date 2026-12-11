import type { BadgeTone } from "@/shared/ui";

export const warehouseKinds = [
  { code: "main", label: "Основной склад" },
  { code: "site", label: "Склад на объекте" },
  { code: "transit", label: "Транзитный" },
  { code: "other", label: "Иной" },
];

export const moveTypes = [
  { code: "init", label: "Начальный остаток" },
  { code: "in", label: "Поступление" },
  { code: "reserve", label: "Резерв" },
  { code: "unreserve", label: "Снятие резерва" },
  { code: "transfer", label: "Перемещение" },
  { code: "issue", label: "Выдача" },
  { code: "use", label: "Использование" },
  { code: "return", label: "Возврат на склад" },
  { code: "writeoff", label: "Списание" },
  { code: "adjust", label: "Корректировка по инвентаризации" },
];

/** Приход — зелёный, расход — красный, остальное нейтрально. */
export const moveTone: Record<string, BadgeTone> = {
  init: "info",
  in: "ok",
  return: "ok",
  reserve: "warn",
  unreserve: "neutral",
  transfer: "info",
  issue: "warn",
  use: "bad",
  writeoff: "bad",
  adjust: "neutral",
};

export const assetKinds = [
  { code: "tool", label: "Инструмент" },
  { code: "machine", label: "Техника" },
  { code: "vehicle", label: "Автомобиль" },
];

export const assetStatuses = [
  { code: "free", label: "На складе" },
  { code: "issued", label: "Выдан" },
  { code: "repair", label: "В ремонте" },
  { code: "off", label: "Списан" },
];

export const assetTone: Record<string, BadgeTone> = {
  free: "ok",
  issued: "info",
  repair: "warn",
  off: "neutral",
};
