import { useState } from "react";
import { useNavigate } from "react-router";
import { Dialog } from "radix-ui";
import { X } from "lucide-react";
import { dmCode, personName, useChatPeople } from "@/entities/chat";
import { useMe } from "@/entities/session";
import { getErrorMessage } from "@/shared/api";
import { Avatar, Input } from "@/shared/ui";
import { chatHref } from "../lib/href";

export function PeopleDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const { data: me } = useMe();
  const { data, isPending, isError, error } = useChatPeople(open);
  const [filter, setFilter] = useState("");
  const navigate = useNavigate();

  const people = (data ?? [])
    .filter((p) => p.id !== me?.id)
    .filter((p) => personName(p).toLowerCase().includes(filter.trim().toLowerCase()));

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-navy-deep/40" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed top-1/2 left-1/2 z-50 flex max-h-[80vh] w-[min(440px,92vw)] -translate-1/2 flex-col rounded-card border border-line bg-surface p-4 shadow-card"
        >
          <div className="mb-3 flex items-center justify-between">
            <Dialog.Title className="font-head text-base font-bold text-navy">
              Написать сотруднику
            </Dialog.Title>
            <Dialog.Close
              className="grid size-9 cursor-pointer place-items-center rounded-ctl hover:bg-surface2"
              aria-label="Закрыть"
            >
              <X size={18} />
            </Dialog.Close>
          </div>
          <Input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Найти по имени"
            autoFocus
          />
          <div className="-mx-1 mt-2 overflow-y-auto">
            {isPending && <p className="px-2 py-3 text-sm text-muted">Загружаем сотрудников…</p>}
            {isError && <p className="px-2 py-3 text-sm text-bad">{getErrorMessage(error)}</p>}
            {data && people.length === 0 && (
              <p className="px-2 py-3 text-sm text-muted">Никого не нашлось.</p>
            )}
            {me &&
              people.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    onOpenChange(false);
                    navigate(chatHref(dmCode(me.id, p.id)), { state: { title: personName(p) } });
                  }}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-ctl px-2 py-2 text-left text-sm hover:bg-surface2"
                >
                  <Avatar name={personName(p)} seed={personName(p)} />
                  {personName(p)}
                </button>
              ))}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
