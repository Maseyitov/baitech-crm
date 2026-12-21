import { useQuery } from "@tanstack/react-query";
import { metaApi } from "../api/metaApi";
import type { Option } from "./types";

export const metaKeys = { all: ["meta"] as const };

export const useMeta = () =>
  useQuery({ queryKey: metaKeys.all, queryFn: metaApi.get, staleTime: Infinity });

export const labelOf = (options: Option[] | undefined, code: string | null | undefined) =>
  options?.find((o) => o.code === code)?.label ?? code ?? "";
