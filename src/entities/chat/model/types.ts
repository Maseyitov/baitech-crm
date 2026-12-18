/** g — общий, o — чат объекта, d — личная переписка. */
export type ChannelSection = "g" | "o" | "d";

export interface Channel {
  code: string;
  name: string;
  section: ChannelSection;
  unread: number;
  /** Последнее сообщение и его время — если сервер их отдаёт. */
  last?: string;
  lastAt?: string;
}

export interface Message {
  id: number;
  author: number;
  name: string;
  text: string;
  at: string;
  reply_to: number | null;
  pinned: boolean;
  /** Сервер может сам сказать «моё» (как chat.js бэкенда). */
  mine?: boolean;
  /** Должность автора, если сервер её отдаёт. */
  position?: string;
}

/** Схема в Swagger пока пустая ([{}]) — берём то, что обычно отдаёт профиль. */
export interface ChatPerson {
  id: number;
  full_name?: string;
  name?: string;
}
