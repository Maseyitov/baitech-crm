/**
 * Добавление записи, которая живёт внутри объекта, с общих страниц — как quick_pick у бэкенда:
 * сначала «Объект → Далее», затем страница этого объекта с открытой формой.
 */
export interface PickTarget {
  /** Заголовок страницы выбора: «Новый расход». */
  title: string;
  /** Вкладка объекта: /projects/:id/<tab>. */
  tab: string;
  /** id формы на вкладке — к ней прокручиваем и ставим курсор. */
  anchor: string;
}

export const pickTargets = {
  expense: { title: "Новый расход", tab: "finance", anchor: "expense-new" },
  payment: { title: "Новое поступление", tab: "finance", anchor: "payment-new" },
  kit: { title: "Новый платёжный комплект", tab: "finance", anchor: "kit-new" },
  reward: { title: "Новое вознаграждение", tab: "rewards", anchor: "reward-new" },
  act: { title: "Новый акт", tab: "acts", anchor: "act-new" },
  task: { title: "Новая задача", tab: "tasks", anchor: "task-new" },
  blocker: { title: "Новое препятствие", tab: "blockers", anchor: "blocker-new" },
  remark: { title: "Новое замечание", tab: "remarks", anchor: "remark-new" },
  document: { title: "Новый документ", tab: "documents", anchor: "doc-new" },
  pto: { title: "Новый документ ПТО", tab: "pto", anchor: "pto-new" },
  section: { title: "Новый раздел проекта", tab: "sections", anchor: "section-new" },
} satisfies Record<string, PickTarget>;

export type PickKind = keyof typeof pickTargets;

export const pickHref = (kind: PickKind) => `/new/${kind}`;
export const pickDone = (kind: PickKind, projectId: number | string) =>
  `/projects/${projectId}/${pickTargets[kind].tab}#${pickTargets[kind].anchor}`;
