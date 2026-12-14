import { useState } from "react";
import { toast } from "sonner";
import { UserName } from "@/entities/employee";
import { usePermission, useMe } from "@/entities/session";
import {
  commentQueries,
  remarkQueries,
  remarkStatuses,
  siteTone,
  type ProjectComment,
  type Remark,
} from "@/entities/site";
import { getErrorMessage } from "@/shared/api";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { cn } from "@/shared/lib/cn";
import { Alert, Button, Card, CardTitle, DateText, Input, StatusBadge } from "@/shared/ui";
import { RecordEditButton } from "@/widgets/dictionary";
import { remarkConfig } from "@/widgets/site-work";
import { bkBtn, bkInput } from "../model/bk";
import { useProject } from "../model/context";
import { AddTop } from "./bk";

type Filter = "all" | "open" | "mine";
const filters: [Filter, string][] = [
  ["all", "Все"],
  ["open", "Открытые"],
  ["mine", "Назначены мне"],
];

const area =
  "w-full resize-y rounded-ctl border border-field bg-field-bg px-2.5 py-2 text-[13px] outline-none placeholder:text-muted/70 focus:border-green focus:ring-3 focus:ring-green/15";

const fail = (e: unknown) => toast.error(getErrorMessage(e));

/**
 * «Замечания» один в один с бэкендом: «+ Добавить» справа; в одной карточке фильтры,
 * список, поле «Новое замечание» и строка Система · Участок · документ · срок; ниже «Комментарии».
 */
export function RemarksBoard() {
  const p = useProject();
  const { data: me } = useMe();
  const canAdd = usePermission(remarkConfig.createPerm ?? "projects.view");
  const [filter, setFilter] = useState<Filter>("all");
  const { data, error, isLoading } = remarkQueries.useList({
    ...LOOKUP_PAGE,
    project: p.id,
    ordering: "-created_at",
  });
  const create = remarkQueries.useCreate();
  const empty = { text: "", system: "", area: "", link: "", due: "" };
  const [form, setForm] = useState(empty);
  const set = (k: keyof typeof empty) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const rows = (data?.results ?? []).filter((r) =>
    filter === "open" ? r.status !== "closed" : filter === "mine" ? r.executor === me?.id : true,
  );

  const submit = () =>
    create.mutate({ ...form, due: form.due || null, project: p.id } as never, {
      onSuccess: () => {
        setForm(empty);
        toast.success("Замечание добавлено");
      },
      onError: fail,
    });

  return (
    <>
      {canAdd && <AddTop target="remark-new" />}
      <Card className="px-3 py-3">
        <CardTitle>Замечания</CardTitle>
        <div className="-mt-1 mb-2.5 flex flex-wrap gap-1.5">
          {filters.map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setFilter(k)}
              className={cn(
                "rounded-full border px-2.5 py-1 text-[11.5px] font-semibold transition-colors",
                filter === k
                  ? "border-green bg-green text-white"
                  : "border-line text-ink hover:bg-surface2",
              )}
            >
              {label}
            </button>
          ))}
        </div>
        {error ? (
          <Alert>{getErrorMessage(error)}</Alert>
        ) : isLoading ? null : !rows.length ? (
          <p className="text-[12.5px] text-muted">Замечаний нет</p>
        ) : (
          <div className="divide-y divide-line">
            {rows.map((r) => (
              <RemarkRow key={r.id} r={r} />
            ))}
          </div>
        )}
        {canAdd && (
          <form
            id="remark-new"
            className="mt-3 scroll-mt-20 space-y-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (form.text.trim()) submit();
            }}
          >
            <textarea
              rows={3}
              className={area}
              placeholder="Новое замечание"
              aria-label="Новое замечание"
              value={form.text}
              onChange={set("text")}
            />
            <div className="grid gap-2 sm:grid-cols-4">
              <Input
                className={bkInput}
                placeholder="Система"
                aria-label="Система"
                value={form.system}
                onChange={set("system")}
              />
              <Input
                className={bkInput}
                placeholder="Участок"
                aria-label="Участок"
                value={form.area}
                onChange={set("area")}
              />
              <Input
                className={bkInput}
                placeholder="Связанный документ или ссылка"
                aria-label="Связанный документ или ссылка"
                value={form.link}
                onChange={set("link")}
              />
              <Input
                type="date"
                className={cn(bkInput, "rounded-ctl")}
                aria-label="Срок"
                value={form.due}
                onChange={set("due")}
              />
            </div>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              className={bkBtn}
              disabled={!form.text.trim() || create.isPending}
            >
              Добавить замечание
            </Button>
          </form>
        )}
      </Card>
      <Comments project={p.id} />
    </>
  );
}

function RemarkRow({ r }: { r: Remark }) {
  const meta = [r.system, r.area].filter(Boolean).join(" · ");
  return (
    <div className="flex flex-wrap items-start gap-3 py-2">
      <div className="min-w-0 flex-1">
        <div className="text-[13px] font-semibold whitespace-pre-line">{r.text}</div>
        <div className="mt-0.5 text-[12px] text-muted">
          {meta && <>{meta} · </>}
          {r.executor ? <UserName id={r.executor} /> : "без исполнителя"}
          {r.due && (
            <>
              {" "}
              · срок <DateText value={r.due} />
            </>
          )}
          {r.link && <> · {r.link}</>}
        </div>
        {r.reply && <div className="mt-1 text-[12.5px] text-info">Ответ: {r.reply}</div>}
      </div>
      <StatusBadge options={remarkStatuses} tones={siteTone} code={r.status} />
      <RecordEditButton config={remarkConfig} queries={remarkQueries} item={r} compact />
    </div>
  );
}

function Comments({ project }: { project: number }) {
  const canAdd = usePermission("projects.view");
  const { data } = commentQueries.useList({ ...LOOKUP_PAGE, project, ordering: "-created_at" });
  const create = commentQueries.useCreate();
  const [text, setText] = useState("");
  const list: ProjectComment[] = data?.results ?? [];
  return (
    <Card className="px-3 py-3">
      <CardTitle>Комментарии</CardTitle>
      {canAdd && (
        <form
          className="space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim()) return;
            create.mutate({ text: text.trim(), project } as never, {
              onSuccess: () => setText(""),
              onError: fail,
            });
          }}
        >
          <textarea
            rows={3}
            className={area}
            placeholder="Комментарий"
            aria-label="Комментарий"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <Button
            type="submit"
            size="sm"
            className={bkBtn}
            disabled={!text.trim() || create.isPending}
          >
            Отправить
          </Button>
        </form>
      )}
      {list.length > 0 && (
        <div className="mt-3 divide-y divide-line border-t border-line">
          {list.slice(0, 30).map((c) => (
            <div key={c.id} className="py-2">
              <div className="text-[11.5px] text-muted">
                {c.author ? <UserName id={c.author} /> : "—"} ·{" "}
                <DateText value={c.created_at} time />
              </div>
              <div className="text-[13px] whitespace-pre-line">{c.text}</div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
