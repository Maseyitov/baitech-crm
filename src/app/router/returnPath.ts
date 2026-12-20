/** Куда вернуть после входа: только путь внутри сайта, иначе на главную. */
export function safeReturnPath(state: unknown): string {
  const from = (state as { from?: { pathname?: unknown; search?: unknown; hash?: unknown } } | null)
    ?.from;
  const path = typeof from?.pathname === "string" ? from.pathname : "";
  if (!path.startsWith("/") || path.startsWith("//") || path.startsWith("/\\") || path === "/login")
    return "/";
  const search = typeof from?.search === "string" ? from.search : "";
  const hash = typeof from?.hash === "string" ? from.hash : "";
  return path + search + hash;
}
