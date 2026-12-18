export const draftKey = (code: string) => `chat-draft:${code}`;

/** Черновик сообщения для чата (пусто, если нет или localStorage недоступен). */
export function readDraft(code: string): string {
  try {
    return localStorage.getItem(draftKey(code)) ?? "";
  } catch {
    return "";
  }
}
