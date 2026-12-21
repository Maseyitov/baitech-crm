import type { BadgeTone } from "@/shared/ui";

const opts = (o: Record<string, string>) =>
  Object.entries(o).map(([code, label]) => ({ code, label }));

export const projectStatuses = opts({
  preparation: "Подготовка",
  in_work: "В работе",
  paused: "Приостановлен",
  handover: "Сдача",
  done: "Завершён",
  archived: "Архив",
});

/** Статусы, для которых сервер требует причину (status_reason). */
export const STATUS_NEEDS_REASON = ["paused", "archived"];

export const projectTone: Record<string, BadgeTone> = {
  preparation: "neutral",
  in_work: "info",
  paused: "warn",
  handover: "info",
  done: "ok",
  archived: "neutral",
  planning: "neutral",
  in_progress: "info",
  completed: "ok",
};

export const accessSections = opts({
  kp: "КП",
  contract: "Договор",
  estimates: "Сметы",
  passport: "Паспорт объекта",
});

export const designFileStages = opts({
  project: "Проект",
  executive: "Исполнительный",
  final: "Заключительный",
});

export const passportStatuses = opts({
  planning: "Планирование",
  in_progress: "В работе",
  paused: "Приостановлен",
  completed: "Завершён",
});

export const locationKinds = opts({
  building: "Здание",
  floor: "Этаж",
  section: "Участок",
  zone: "Зона",
});

export const objectDocKinds = opts({
  appendix: "Приложение к договору",
  related: "Связанный документ",
});
