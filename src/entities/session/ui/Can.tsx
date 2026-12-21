import type { ReactNode } from "react";
import { usePermission } from "../lib/permissions";

/** Показывает детей, только если у пользователя есть все перечисленные права. */
export function Can({
  perm,
  children,
  fallback = null,
}: {
  perm: string | string[];
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return usePermission(perm) ? children : fallback;
}
