import { DropdownMenu } from "radix-ui";
import { Link } from "react-router";
import { Plus } from "lucide-react";
import { hasPermission, useMe } from "@/entities/session";

/**
 * Быстрое создание (меню «+» в шапке, как у бэкенда). Записи внутри объекта идут через
 * «Объект → Далее» (/new/…), остальное — в раздел с сразу открытой формой (?create=1).
 */
const items = [
  { to: "/projects?create=1", label: "Объект", perm: "projects.create" },
  { to: "/new/task", label: "Задачу", perm: "projects.view" },
  { to: "/tasks/plan", label: "Работу в график", perm: "projects.view" },
  { to: "/new/blocker", label: "Препятствие", perm: "projects.view" },
  { to: "/new/remark", label: "Замечание", perm: "projects.view" },
  { to: "/new/document", label: "Документ", perm: "projects.view" },
  { to: "/sales/leads?create=1", label: "Обращение", perm: "sales.view" },
  { to: "/sales/clients?create=1", label: "Клиента", perm: "sales.view" },
  { to: "/new/expense", label: "Расход", perm: "fin.expenses" },
  { to: "/new/payment", label: "Поступление", perm: "fin.payments" },
  { to: "/new/reward", label: "Вознаграждение", perm: "fin.rewards" },
];

export function QuickCreate() {
  const { data: me } = useMe();
  const visible = items.filter((i) => hasPermission(me, i.perm));
  if (!visible.length) return null;
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        aria-label="Быстро создать"
        title="Быстро создать"
        className="grid size-9 flex-none cursor-pointer place-items-center rounded-ctl bg-linear-to-b from-[#07a65a] to-green text-white shadow-pri transition hover:brightness-110"
      >
        <Plus size={18} strokeWidth={2.4} />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={6}
          className="z-50 max-h-[70vh] min-w-[230px] overflow-auto rounded-card border border-line bg-surface p-1.5 shadow-card"
        >
          <DropdownMenu.Label className="px-2.5 py-1.5 text-xs font-semibold text-muted">
            Создать
          </DropdownMenu.Label>
          {visible.map((i) => (
            <DropdownMenu.Item key={i.to} asChild>
              <Link
                to={i.to}
                className="flex cursor-pointer items-center gap-2 rounded-ctl px-2.5 py-2 text-sm outline-none data-highlighted:bg-surface2"
              >
                <Plus size={15} className="text-green" /> {i.label}
              </Link>
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
