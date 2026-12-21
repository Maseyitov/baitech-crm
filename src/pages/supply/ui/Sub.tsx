import type { ReactNode } from "react";

/** Серая строка под основным значением ячейки; пустая не выводится. */
export function Sub({ children }: { children?: ReactNode }) {
  if (children == null || children === "" || children === false) return null;
  return <div className="text-[12.5px] text-muted">{children}</div>;
}
