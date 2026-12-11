import { api } from "@/shared/api/instance";
import type { LoginValues } from "../model/schema";

export const authApi = {
  login: (data: LoginValues) =>
    api.post<{ token: string }>("/auth/login", data).then((r) => r.data),
};
