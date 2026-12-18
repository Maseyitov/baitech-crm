import { Navigate, useParams } from "react-router";
import { useChannels } from "@/entities/chat";
import { cn } from "@/shared/lib/cn";
import { Empty } from "@/shared/ui";
import { ChannelList } from "./ui/ChannelList";
import { chatHref } from "./lib/href";
import { Thread } from "./ui/Thread";

export function ChatsPage() {
  const { code: raw } = useParams();
  const code = raw ? decodeURIComponent(raw) : undefined;
  const { data: channels } = useChannels();

  // На широком экране сразу открываем первый канал.
  const first = channels?.[0]?.code;
  const isDesktop =
    typeof window !== "undefined" && window.matchMedia("(min-width: 768px)").matches;
  if (!code && first && isDesktop) return <Navigate to={chatHref(first)} replace />;

  return (
    <div className="chat-page grid min-h-[420px] grid-cols-[minmax(0,1fr)] overflow-hidden rounded-card border border-line bg-surface shadow-card md:grid-cols-[300px_minmax(0,1fr)] lg:grid-cols-[340px_minmax(0,1fr)]">
      <aside className={cn("min-h-0 border-line md:block md:border-r", code && "hidden")}>
        <ChannelList activeCode={code} />
      </aside>
      <section className={cn("min-h-0 min-w-0", !code && "hidden md:block")}>
        {code ? (
          <Thread key={code} code={code} />
        ) : (
          <div className="chat-bg grid h-full place-items-center p-6">
            <Empty title="Выберите чат">Слева общий чат, чаты объектов и личные переписки.</Empty>
          </div>
        )}
      </section>
    </div>
  );
}
