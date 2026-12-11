import { isAxiosError } from "axios";
import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import type { ApiErrorBody } from "./types";

const FALLBACK = "Что-то пошло не так. Попробуйте ещё раз.";

/** Тексты для ответов, в которых сервер сам не объяснил причину. */
const STATUS_MESSAGES: Record<number, string> = {
  403: "У вас нет прав на это действие. Обратитесь к руководителю.",
  404: "Запись не найдена или у вас нет к ней доступа.",
  409: "Нельзя удалить: на эту запись ссылаются другие данные.",
  413: "Файл слишком большой.",
  429: "Слишком много попыток. Подождите минуту и попробуйте снова.",
  500: "На сервере произошла ошибка. Мы уже знаем о ней — попробуйте позже.",
  502: "Сервер сейчас недоступен. Подождите минуту и попробуйте снова.",
  503: "Сервер на обслуживании. Подождите несколько минут и попробуйте снова.",
  504: "Сервер долго не отвечает. Проверьте интернет и попробуйте снова.",
};

const bodyOf = (error: unknown): ApiErrorBody | undefined =>
  isAxiosError<ApiErrorBody>(error) &&
  error.response?.data &&
  typeof error.response.data === "object" &&
  !(error.response.data instanceof Blob)
    ? error.response.data
    : undefined;

export const statusOf = (error: unknown) =>
  isAxiosError(error) ? error.response?.status : undefined;

/** Понятный текст ошибки для пользователя. */
export function getErrorMessage(error: unknown, fallback = FALLBACK): string {
  if (isAxiosError(error) && !error.response) {
    if (error.code === "ECONNABORTED") return STATUS_MESSAGES[504]!;
    return typeof navigator !== "undefined" && !navigator.onLine
      ? "Нет интернета. Проверьте подключение и попробуйте снова."
      : "Не удаётся связаться с сервером. Проверьте интернет и попробуйте снова.";
  }
  const status = statusOf(error);
  // 5xx от nginx приходят HTML-страницей, поэтому для них берём свой текст.
  if (status && status >= 500) return STATUS_MESSAGES[status] ?? STATUS_MESSAGES[500]!;
  const body = bodyOf(error);
  return (
    body?.detail ??
    body?.non_field_errors?.[0] ??
    (status ? STATUS_MESSAGES[status] : undefined) ??
    fallback
  );
}

/**
 * Раскладывает ошибки 400 вида {"поле": ["сообщение"]} по полям формы.
 * Возвращает общий текст, если он есть (detail, non_field_errors или поле не из формы).
 */
export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[],
): string | null {
  const body = bodyOf(error);
  if (!body || statusOf(error) !== 400) return getErrorMessage(error);
  let rest: string | null = body.detail ?? body.non_field_errors?.[0] ?? null;
  for (const [key, value] of Object.entries(body)) {
    const message = Array.isArray(value) ? value[0] : undefined;
    if (!message) continue;
    if ((fields as readonly string[]).includes(key)) setError(key as Path<T>, { message });
    else if (key !== "non_field_errors") rest ??= message;
  }
  return rest;
}
