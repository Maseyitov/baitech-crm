import { useMe } from "../model/queries";
import type { User } from "../model/types";

export const hasPermission = (user: User | undefined, perm: string | string[]) => {
  if (!user) return false;
  const required = Array.isArray(perm) ? perm : [perm];
  return required.every((p) => user.permissions.includes(p));
};

export const usePermission = (perm: string | string[]) => hasPermission(useMe().data, perm);
