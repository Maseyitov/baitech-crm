import type { BadgeTone } from "@/shared/ui";

const opts = (o: Record<string, string>) =>
  Object.entries(o).map(([code, label]) => ({ code, label }));

export const taskStatuses = opts({
  todo: "К выполнению",
  doing: "В работе",
  wait: "Ожидает",
  review: "Выполнена — ждёт подтверждения",
  done: "Готово",
  confirmed: "Подтверждена",
});

export const stageKeys = opts({
  data: "Исходные данные",
  design: "Проектирование",
  prep: "Подготовка",
  mount: "Монтаж",
  test: "Испытания",
  pnr: "Пусконаладка",
  pto: "ПТО",
  accept: "Приёмка",
});

export const stageStatuses = opts({
  todo: "Не начат",
  work: "В работе",
  done: "Выполнен",
  excluded: "Исключён из договора",
  other: "Выполняет другая организация",
});

export const blockerStatuses = opts({ open: "Открыто", closed: "Снято" });

export const designStages = opts({
  init: "Исходные данные",
  concept: "Эскизный проект",
  design: "Проект",
  work: "Рабочая документация",
  approval: "Согласование",
  final: "Выпуск",
});

export const designStatuses = opts({
  todo: "Не начат",
  work: "В работе",
  review: "На проверке",
  done: "Готов",
  hold: "Пауза",
});

export const remarkStatuses = opts({
  open: "Открыто",
  answered: "Исполнитель ответил",
  fixed: "Исправлено",
  closed: "Закрыто",
});

export const docKinds = opts({
  permit: "Разрешение / допуск",
  tech: "Техническая документация",
  act: "Акт",
  invoice: "Счёт / накладная",
  other: "Другое",
});

export const docDirections = opts({ in: "Входящий", out: "Исходящий", int: "Внутренний" });

export const docStatuses = opts({
  draft: "Черновик",
  sent: "Отправлен",
  wait: "Ожидает ответа",
  answered: "Ответ получен",
  signed: "Подписан",
  archive: "В архиве",
});

export const systemStatuses = opts({
  planned: "В плане",
  work: "Монтаж",
  commissioning: "Пусконаладка",
  done: "Сдана",
});

export const ptoKinds = opts({
  scheme: "Исполнительная схема",
  hidden: "Акт скрытых работ",
  journal: "Журнал работ",
  cert: "Сертификат / паспорт",
  other: "Другое",
});

export const ptoStatuses = opts({
  todo: "Нужно подготовить",
  ready: "Готово",
  signed: "Подписано",
});

/** Цвета статусов всех списков раздела: не начато — серый, в работе — синий, готово — зелёный. */
export const siteTone: Record<string, BadgeTone> = {
  todo: "neutral",
  doing: "info",
  work: "info",
  wait: "warn",
  review: "info",
  done: "ok",
  confirmed: "ok",
  excluded: "neutral",
  other: "neutral",
  open: "bad",
  closed: "ok",
  hold: "warn",
  answered: "info",
  fixed: "info",
  draft: "neutral",
  sent: "info",
  signed: "ok",
  archive: "neutral",
  planned: "neutral",
  commissioning: "info",
  ready: "info",
};
