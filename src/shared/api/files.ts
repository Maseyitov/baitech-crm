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

function saveBlob(blob: Blob, filename: string) {
  const href = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href, download: filename });
  a.click();
  setTimeout(() => URL.revokeObjectURL(href), 10_000);
}

export async function downloadFile(url: string) {
  const { blob, filename } = await fetchFile(url);
  saveBlob(blob, filename);
}

/**
 * Типы, которые безопасно показать во вкладке. Остальное (HTML, SVG, XML, неизвестное)
 * только скачиваем: открытый из blob файл работает от имени сайта, и скрипт внутри
 * загруженного HTML/SVG мог бы прочитать токены.
 */
export const isSafeInline = (type: string) => {
  const t = type.split(";")[0]!.trim().toLowerCase();
  return (
    t === "application/pdf" ||
    t === "text/plain" ||
    /^image\/(png|jpe?g|gif|webp|bmp|avif)$/.test(t) ||
    /^(video|audio)\/[\w.+-]+$/.test(t)
  );
};

/** Открывает файл (например PDF) в новой вкладке; небезопасные типы — скачивает. */
export async function openFile(url: string) {
  // Вкладку открываем сразу, до await, иначе браузер заблокирует всплывающее окно.
  const tab = window.open("", "_blank");
  if (tab) tab.opener = null;
  try {
    const { blob, filename } = await fetchFile(url, { inline: true });
    if (!isSafeInline(blob.type)) {
      tab?.close();
      saveBlob(blob, filename);
      return;
    }
    const href = URL.createObjectURL(blob);
    if (tab) tab.location.href = href;
    else window.location.href = href;
    setTimeout(() => URL.revokeObjectURL(href), 60_000);
  } catch (e) {
    tab?.close();
    throw e;
  }
}
