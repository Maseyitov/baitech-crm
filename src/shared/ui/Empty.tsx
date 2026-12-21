import type { ReactNode } from "react";

export function Empty({
  title,
  children,
  action,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="px-4 py-9 text-center text-muted">
      <b className="mb-1 block text-base text-ink">{title}</b>
      {children}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
