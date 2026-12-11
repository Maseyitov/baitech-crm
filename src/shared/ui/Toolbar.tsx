import type { ReactNode } from "react";

/** Строка над списком: поиск и фильтры слева, действия справа. */
export function Toolbar({ children, actions }: { children?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2">
      {children}
      <div className="flex-1" />
      {actions}
    </div>
  );
}
