import type { ReactNode } from "react";

export function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[13.5px] font-medium text-muted">{label}</span>
      {children}
      {error ? (
        <span className="block text-[12.5px] text-bad">{error}</span>
      ) : (
        hint && <span className="block text-[12.5px] text-muted">{hint}</span>
      )}
    </label>
  );
}
