import { isAxiosError } from "axios";
import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import type { ApiErrorBody } from "./types";

const FALLBACK = "Что-то пошло не так. Попробуйте ещё раз.";

const bodyOf = (error: unknown): ApiErrorBody | undefined =>
  isAxiosError<ApiErrorBody>(error) && typeof error.response?.data === "object"
    ? error.response.data
    : undefined;

/** Общий текст ошибки: detail или non_field_errors. */
export function getErrorMessage(error: unknown, fallback = FALLBACK): string {
  if (isAxiosError(error) && !error.response) return "Нет связи с сервером. Проверьте интернет.";
  const body = bodyOf(error);
  return body?.detail ?? body?.non_field_errors?.[0] ?? fallback;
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
  if (!body || !isAxiosError(error) || error.response?.status !== 400)
    return getErrorMessage(error);
  let rest: string | null = body.detail ?? body.non_field_errors?.[0] ?? null;
  for (const [key, value] of Object.entries(body)) {
    const message = Array.isArray(value) ? value[0] : undefined;
    if (!message) continue;
    if ((fields as readonly string[]).includes(key)) setError(key as Path<T>, { message });
    else if (key !== "non_field_errors") rest ??= message;
  }
  return rest;
}
