import type { ChatPerson } from "../model/types";

/** Код личного канала: dm:<меньший id>:<больший id>. */
export const dmCode = (a: number, b: number) => `dm:${Math.min(a, b)}:${Math.max(a, b)}`;

/** Закреплять можно только в обычных каналах, не в чатах объектов. */
export const canPin = (code: string) => !code.startsWith("obj:");

export const personName = (p: ChatPerson) => p.full_name ?? p.name ?? `Сотрудник #${p.id}`;
