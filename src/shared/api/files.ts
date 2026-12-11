import { api, API_URL } from "./instance";

/** Ссылки на файлы приходят путём вида /api/v1/files/...; достраиваем до адреса бэкенда. */
export const resolveFileUrl = (url: string) =>
  new URL(url, new URL(API_URL, window.location.origin)).toString();

const filenameFrom = (disposition: string | undefined) => {
  if (!disposition) return null;
  const star = /filename\*=UTF-8''([^;]+)/i.exec(disposition);
  if (star) return decodeURIComponent(star[1]!);
  return /filename="?([^";]+)"?/i.exec(disposition)?.[1] ?? null;
};

/** Скачивает файл с заголовком Authorization (прямые ссылки бэкенд не отдаёт). */
export async function fetchFile(url: string, { inline = false } = {}) {
  const res = await api.get<Blob>(resolveFileUrl(url), {
    responseType: "blob",
    params: inline ? { inline: 1 } : undefined,
  });
  const fallback = decodeURIComponent(
    url.split("?")[0]!.split("/").filter(Boolean).at(-1) ?? "file",
  );
  return { blob: res.data, filename: filenameFrom(res.headers["content-disposition"]) ?? fallback };
}

export async function downloadFile(url: string) {
  const { blob, filename } = await fetchFile(url);
  const href = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href, download: filename });
  a.click();
  setTimeout(() => URL.revokeObjectURL(href), 10_000);
}

/** Открывает файл (например PDF) в новой вкладке. */
export async function openFile(url: string) {
  // Вкладку открываем сразу, до await, иначе браузер заблокирует всплывающее окно.
  const tab = window.open("", "_blank");
  try {
    const { blob } = await fetchFile(url, { inline: true });
    const href = URL.createObjectURL(blob);
    if (tab) tab.location.href = href;
    else window.location.href = href;
    setTimeout(() => URL.revokeObjectURL(href), 60_000);
  } catch (e) {
    tab?.close();
    throw e;
  }
}
