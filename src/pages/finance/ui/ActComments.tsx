import { useState } from "react";
import { LoaderCircle, Send } from "lucide-react";
import { toast } from "sonner";
import { actCommentQueries } from "@/entities/finance";
import { UserName } from "@/entities/employee";
import { usePermission } from "@/entities/session";
import { getErrorMessage } from "@/shared/api";
import { Alert, Button, Empty } from "@/shared/ui";
import { DateText } from "./cells";

const MAX = 2000;

/** Комментарии к акту: изменять и удалять их нельзя, только добавлять. */
export function ActComments({ act }: { act: number }) {
  const canWrite = usePermission("fin.docs");
  const { data, isLoading, isError, error } = actCommentQueries.useList({
    act,
    ordering: "at",
    page_size: 200,
  });
  const create = actCommentQueries.useCreate();
  const [text, setText] = useState("");

  const send = () => {
    const value = text.trim();
    if (!value) return;
    create.mutate(
      { text: value, act },
      { onSuccess: () => setText(""), onError: (e) => toast.error(getErrorMessage(e)) },
    );
  };

  if (isError) return <Alert>{getErrorMessage(error)}</Alert>;

  return (
    <div className="space-y-3">
      {isLoading ? (
        <p className="text-sm text-muted">Загрузка…</p>
      ) : data?.results.length ? (
        <ul className="space-y-2.5">
          {data.results.map((c) => (
            <li key={c.id} className="rounded-ctl border border-line bg-surface2/60 px-3 py-2">
              <div className="flex justify-between gap-2 text-[12.5px] text-muted">
                <span className="font-medium text-navy">
                  <UserName id={c.author} />
                </span>
                <DateText value={c.at} time />
              </div>
              <p className="mt-1 text-sm whitespace-pre-line">{c.text}</p>
            </li>
          ))}
        </ul>
      ) : (
        <Empty title="Комментариев пока нет" />
      )}
      {canWrite && (
        <div className="flex items-end gap-2">
          <textarea
            rows={2}
            maxLength={MAX}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            placeholder="Комментарий к акту. Enter — отправить, Shift+Enter — новая строка"
            aria-label="Комментарий"
            className="w-full resize-y rounded-ctl border border-field bg-white px-2.5 py-2 text-[15px] outline-none focus:border-green focus:ring-3 focus:ring-green/15"
          />
          <Button
            variant="primary"
            onClick={send}
            disabled={!text.trim() || create.isPending}
            aria-label="Отправить"
          >
            {create.isPending ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : (
              <Send size={16} />
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
