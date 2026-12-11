import { api } from "@/shared/api";
import type { Channel, ChatPerson, Message } from "../model/types";

// В примерах Swagger списки обёрнуты во второй массив ([[...]]); принимаем оба вида.
const flat = <T>(data: T[] | T[][]): T[] =>
  Array.isArray(data[0]) ? (data as T[][]).flat() : (data as T[]);

const path = (code: string) => `/chat/channels/${encodeURIComponent(code)}`;

export const chatApi = {
  channels: () => api.get<Channel[] | Channel[][]>("/chat/channels/").then((r) => flat(r.data)),
  people: () => api.get<ChatPerson[]>("/chat/people/").then((r) => r.data),
  messages: (code: string, params?: { after?: number; q?: string }) =>
    api
      .get<Message[] | Message[][]>(`${path(code)}/messages/`, { params })
      .then((r) => flat(r.data)),
  send: (code: string, data: { text: string; reply_to?: number | null }) =>
    api.post<Message>(`${path(code)}/messages/`, data).then((r) => r.data),
  markRead: (code: string) => api.post<void>(`${path(code)}/read/`).then(() => undefined),
  togglePin: (id: number) =>
    api.post<{ pinned: boolean }>(`/chat/messages/${id}/pin/`).then((r) => r.data),
};
