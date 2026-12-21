import { useSearchParams } from "react-router";
import { cn } from "@/shared/lib/cn";

/** Переключатель «Карточки / Таблица» для списка объектов; выбор хранится в адресе. */
export function ViewToggle() {
  const [params, setParams] = useSearchParams();
  const table = params.get("view") === "table";
  const set = (t: boolean) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (t) next.set("view", "table");
      else next.delete("view");
      return next;
    });
  const cls = (on: boolean) =>
    cn(
      "inline-flex min-h-8 cursor-pointer items-center rounded-full border px-3 text-[13px]",
      on ? "border-navy bg-navy font-semibold text-white" : "border-line bg-surface text-ink",
    );
  return (
    <div className="flex justify-end gap-1.5" role="group" aria-label="Вид списка">
      <button
        type="button"
        aria-pressed={!table}
        className={cls(!table)}
        onClick={() => set(false)}
      >
        Карточки
      </button>
      <button type="button" aria-pressed={table} className={cls(table)} onClick={() => set(true)}>
        Таблица
      </button>
    </div>
  );
}
