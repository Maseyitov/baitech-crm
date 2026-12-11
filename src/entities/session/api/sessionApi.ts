import { api } from "@/shared/api";
import type { AuthResponse, User } from "../model/types";

export const sessionApi = {
  login: (data: { email: string; password: string }) =>
    api.post<AuthResponse>("/auth/login/", data).then((r) => r.data),
  me: () => api.get<User>("/me/").then((r) => r.data),
  updateMe: (data: Pick<User, "full_name" | "phone">) =>
    api.patch<User>("/me/", data).then((r) => r.data),
  changePassword: (data: { old_password: string; new_password: string }) =>
    api.post<void>("/me/password/", data).then(() => undefined),
};
