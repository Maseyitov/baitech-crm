/** Имя из ФИО. Как на бэке, ФИО идёт «Фамилия Имя Отчество», поэтому берём второе слово. */
export function firstName(fullName: string | null | undefined): string {
  const words = fullName?.trim().split(/\s+/) ?? [];
  return words[1] ?? words[0] ?? "";
}
