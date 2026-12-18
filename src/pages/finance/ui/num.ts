/** Сумма из строки или числа бэкенда в число для итогов. */
export const num = (v: string | number | null | undefined) => Number(v ?? 0) || 0;
