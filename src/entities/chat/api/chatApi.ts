import { api } from "@/shared/api";
import type { Channel, ChannelSection, ChatPerson, Message } from "../model/types";

type Raw = Record<string, unknown>;
const isObj = (v: unknown): v is Raw => !!v && typeof v === "object" && !Array.isArray(v);

/**
 * Список из ответа сервера в любом виде: [...], [[...]] (пример Swagger),
 * {results: [...]} (пагинация) или {messages|channels|people: [...]} (как у chat.js бэкенда).
 */
export function listOf(data: unknown, ...keys: string[]): Raw[] {
  if (Array.isArray(data)) return (Array.isArray(data[0]) ? data.flat() : data).filter(isObj);
  if (isObj(data))
    for (const k of ["results", ...keys]) if (Array.isArray(data[k])) return listOf(data[k]);
  return [];
}

const idOf = (v: unknown): number | null =>
  typeof v === "number" ? v : isObj(v) && typeof v.id === "number" ? v.id : null;

const str = (v: unknown) => (typeof v === "string" ? v : v == null ? "" : String(v));

const SECTIONS: ChannelSection[] = ["g", "o", "d"];

function lastOf(c: Raw): Pick<Channel, "last" | "lastAt"> {
  const m = isObj(c.last_message) ? c.last_message : isObj(c.last) ? c.last : null;
  const text = m ? str(m.text) : str(c.last_text ?? (typeof c.last === "string" ? c.last : ""));
  const who = m ? str(m.name ?? (isObj(m.author) ? m.author.full_name : "")) : "";
  const at = m ? str(m.at ?? m.created_at) : str(c.last_at);
  return {
    ...(text && { last: who ? `${who.split(" ")[0]}: ${text}` : text }),
    ...(at && { lastAt: at }),
  };
}

export function toChannel(c: Raw): Channel {
  const code = str(c.code ?? c.id);
  const section = SECTIONS.includes(c.section as ChannelSection)
    ? (c.section as ChannelSection)
    : code.startsWith("obj:")
      ? "o"
      : code.startsWith("dm:")
        ? "d"
        : "g";
  return {
    code,
    name: str(c.name ?? c.title) || code,
    section,
    unread: Number(c.unread ?? c.unread_count ?? 0) || 0,
    ...lastOf(c),
  };
}

export function toMessage(m: Raw): Message {
  const author = isObj(m.author) ? m.author : null;
  return {
    id: Number(m.id),
    author: idOf(m.author) ?? idOf(m.user) ?? 0,
    name: str(m.name ?? author?.full_name ?? author?.name ?? m.author_name) || "Сотрудник",
    text: str(m.text),
    at: str(m.at ?? m.created_at ?? m.created),
    reply_to: idOf(m.reply_to),
    pinned: !!m.pinned,
    mine: typeof m.mine === "boolean" ? m.mine : undefined,
    position: str(m.position) || undefined,
  };
}

const path = (code: string) => `/chat/channels/${encodeURIComponent(code)}`;

export const chatApi = {
  channels: () =>
    api.get("/chat/channels/").then((r) =>
      listOf(r.data, "channels")
        .map(toChannel)
        .filter((c) => c.code),
    ),
  people: () =>
    api.get("/chat/people/").then((r) =>
      listOf(r.data, "people", "users").map((p): ChatPerson => ({
        id: Number(p.id),
        full_name: str(p.full_name ?? p.name) || undefined,
      })),
    ),
  messages: (code: string, params?: { after?: number; q?: string }) =>
    api.get(`${path(code)}/messages/`, { params }).then((r) =>
      listOf(r.data, "messages")
        .map(toMessage)
        .filter((m) => Number.isFinite(m.id))
        .sort((a, b) => a.id - b.id),
    ),
  send: (code: string, { text, reply_to }: { text: string; reply_to?: number | null }) =>
    // reply_to отправляем только при ответе: пустое значение сервер не принимает.
    api.post(`${path(code)}/messages/`, reply_to ? { text, reply_to } : { text }).then((r) => {
      const d = r.data as unknown;
      return toMessage(isObj(d) && isObj(d.message) ? d.message : (d as Raw));
    }),
  markRead: (code: string) => api.post<void>(`${path(code)}/read/`).then(() => undefined),
  togglePin: (id: number) =>
    api.post<{ pinned: boolean }>(`/chat/messages/${id}/pin/`).then((r) => r.data),
};
