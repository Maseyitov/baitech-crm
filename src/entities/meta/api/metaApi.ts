import { api } from "@/shared/api";
import type { Meta } from "../model/types";

export const metaApi = { get: () => api.get<Meta>("/meta/").then((r) => r.data) };
