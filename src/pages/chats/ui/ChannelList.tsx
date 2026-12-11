import { useState } from "react";
import { Link } from "react-router";
import { Building2, Plus, UsersRound } from "lucide-react";
import { useChannels, type Channel, type ChannelSection } from "@/entities/chat";
import { getErrorMessage } from "@/shared/api";
import { Avatar } from "@/shared/ui";
import { cn } from "@/shared/lib/cn";
import { PeopleDialog } from "./PeopleDialog";
import { chatHref } from "../lib/href";

const groups: { section: ChannelSection; title: string }[] = [
  { section: "g", title: "Общие чаты" },
  { section: "o", title: "Чаты объектов" },
  { section: "d", title: "Личные сообщения" },
];

function ChannelIcon({ channel }: { channel: Channel }) {
  if (channel.section === "d")
    return <Avatar name={channel.name} className="size-7 text-[11.5px]" />;
  const Icon = channel.section === "o" ? Building2 : UsersRound;
  return <Icon size={20} strokeWidth={1.8} className="flex-none" />;
}

export function ChannelList({ activeCode }: { activeCode?: string }) {
  const { data, isPending, isError, error } = useChannels();
  const [peopleOpen, setPeopleOpen] = useState(false);

  return (
    <div className="h-full overflow-y-auto p-2">
      {isPending && <p className="px-2.5 py-2 text-sm text-muted">Загружаем чаты…</p>}
      {isError && <p className="px-2.5 py-2 text-sm text-bad">{getErrorMessage(error)}</p>}
      {data &&
        groups.map(({ section, title }) => {
          const items = data.filter((c) => c.section === section);
          if (section !== "d" && items.length === 0) return null;
          return (
            <div key={section}>
              <h5 className="mx-2.5 mt-2.5 mb-1 text-xs font-semibold text-muted">{title}</h5>
              {items.length === 0 && (
                <p className="px-2.5 py-1 text-[13px] text-muted">Переписок пока нет.</p>
              )}
              {items.map((c) => (
                <Link
                  key={c.code}
                  to={chatHref(c.code)}
                  className={cn(
                    "flex min-h-11 items-center gap-2 rounded-ctl px-2.5 py-1.5 text-left text-sm hover:bg-surface2",
                    c.code === activeCode &&
                      "bg-accent-soft font-semibold text-navy shadow-[inset_3px_0_0_var(--color-green)] hover:bg-accent-soft",
                  )}
                >
                  <ChannelIcon channel={c} />
                  <span className="min-w-0 flex-1">{c.name}</span>
                  {c.unread > 0 && (
                    <span className="grid h-[19px] min-w-[19px] place-items-center rounded-full bg-bad px-1.5 text-[11.5px] font-semibold text-white">
                      {c.unread}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          );
        })}
      <button
        type="button"
        onClick={() => setPeopleOpen(true)}
        className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-ctl px-2.5 py-2.5 text-sm font-semibold text-navy hover:bg-surface2"
      >
        <Plus size={18} /> Написать сотруднику
      </button>
      <PeopleDialog open={peopleOpen} onOpenChange={setPeopleOpen} />
    </div>
  );
}
