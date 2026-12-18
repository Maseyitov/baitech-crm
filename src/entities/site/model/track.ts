import type { ProjectStage } from "./types";

export const DONE = new Set(["done", "excluded", "other"]);

/**
 * Регламент этапов бэкенда (stage_track, 12 этапов). Ключи сопоставляются с
 * записями «Этапы» (project-stages) по полю key.
 */
export const TRACK = [
  {
    key: "contract",
    label: "Подписание договора",
    what: "Согласовываем системы, объёмы, стоимость, сроки, условия оплаты и границы ответственности. Отдельно фиксируем, кто выполняет ПНР.",
    done: "Договор и приложения подписаны. Руководитель проекта назначен.",
  },
  { key: "docs", label: "Приёмка и проверка документации", what: "", done: "" },
  { key: "survey", label: "Обследование и согласование фронта работ", what: "", done: "" },
  { key: "planning", label: "Планирование и мобилизация", what: "", done: "" },
  { key: "supply", label: "Комплектация и выдача материалов", what: "", done: "" },
  { key: "routes", label: "Разметка и монтаж кабельных трасс", what: "", done: "" },
  { key: "cabling", label: "Прокладка и маркировка кабеля", what: "", done: "" },
  { key: "cabinets", label: "Монтаж шкафов и оборудования", what: "", done: "" },
  { key: "termination", label: "Оконцевание и коммутация", what: "", done: "" },
  { key: "check", label: "Проверка монтажа и линий", what: "", done: "" },
  { key: "ready", label: "Подтверждение готовности к ПНР", what: "", done: "" },
  { key: "pnr", label: "Пусконаладочные работы (ПНР)", what: "", done: "" },
];

/** Номер текущего этапа: идущий в работе или первый незавершённый. */
export function currentStage(stages: Pick<ProjectStage, "key" | "status">[]) {
  const byKey = new Map(stages.map((x) => [x.key, x]));
  const work = TRACK.findIndex((k) => byKey.get(k.key)?.status === "work");
  return Math.max(
    0,
    work >= 0 ? work : TRACK.findIndex((k) => !DONE.has(byKey.get(k.key)?.status ?? "")),
  );
}
