import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { chatApi } from "../api/chatApi";
import type { Message } from "./types";

export const chatKeys = {
  all: ["chat"] as const,
  channels: ["chat", "channels"] as const,
  people: ["chat", "people"] as const,
  messages: (code: string, q = "") => ["chat", "messages", code, q] as const,
};

const POLL_MS = 5_000;

export const useChannels = () =>
  useQuery({ queryKey: chatKeys.channels, queryFn: chatApi.channels, refetchInterval: 30_000 });

export const useUnreadChat = () => {
  const { data } = useChannels();
  return data?.reduce((sum, c) => sum + c.unread, 0) ?? 0;
};

export const useChatPeople = (enabled = true) =>
  useQuery({ queryKey: chatKeys.people, queryFn: chatApi.people, enabled, staleTime: 5 * 60_000 });

const merge = (old: Message[] = [], fresh: Message[]) => {
  const ids = new Set(old.map((m) => m.id));
  return [...old, ...fresh.filter((m) => !ids.has(m.id))];
};

/** Сообщения канала + опрос новых через ?after=<последний id>. При поиске опрос выключен. */
export const useChannelMessages = (code: string, q = "") => {
  const queryClient = useQueryClient();
  const key = chatKeys.messages(code, q);
  const query = useQuery({
    queryKey: key,
    queryFn: () => chatApi.messages(code, q ? { q } : undefined),
    enabled: !!code,
  });

  const ready = query.isSuccess;
  useEffect(() => {
    if (!code || q || !ready) return;
    const timer = setInterval(async () => {
      if (document.hidden) return;
      const current = queryClient.getQueryData<Message[]>(key) ?? [];
      try {
        const fresh = await chatApi.messages(code, { after: current.at(-1)?.id });
        if (fresh.length) queryClient.setQueryData<Message[]>(key, (old) => merge(old, fresh));
      } catch {
        // сеть пропала — попробуем на следующем тике
      }
    }, POLL_MS);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- key выводится из code и q
  }, [code, q, ready, queryClient]);

  return query;
};

export const useSendMessage = (code: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { text: string; reply_to?: number | null }) => chatApi.send(code, data),
    onSuccess: (msg) =>
      queryClient.setQueryData<Message[]>(chatKeys.messages(code), (old) => merge(old, [msg])),
  });
};

export const useTogglePin = (code: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: chatApi.togglePin,
    onSuccess: ({ pinned }, id) =>
      queryClient.setQueriesData<Message[]>({ queryKey: ["chat", "messages", code] }, (old) =>
        old?.map((m) => (m.id === id ? { ...m, pinned } : m)),
      ),
  });
};

export const useMarkRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: chatApi.markRead,
    onSuccess: (_, code) =>
      queryClient.setQueryData(
        chatKeys.channels,
        (old: { code: string; unread: number }[] | undefined) =>
          old?.map((c) => (c.code === code ? { ...c, unread: 0 } : c)),
      ),
  });
};
