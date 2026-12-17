import type { ReactNode } from "react";

/**
 * Строка над списком: поиск и фильтры слева, действия справа.
 * На телефоне — ровная сетка в две колонки (поиск, даты и кнопки на всю ширину).
 */
export function Toolbar({ children, actions }: { children?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="bt-toolbar mb-3 flex flex-wrap items-center gap-2">
      {children}
      <div className="bt-spacer flex-1" />
      {actions && <div className="bt-actions ml-auto flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
