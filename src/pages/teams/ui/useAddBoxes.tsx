import { useState, type FormEvent, type ReactNode } from "react";
import { Button, Collapse } from "@/shared/ui";

export interface AddItem {
  key: string;
  label: string;
  primary?: boolean;
  submit?: string;
  /** Возвращает true, если форму можно закрыть. */
  onSubmit: () => Promise<boolean> | boolean;
  pending?: boolean;
  content: ReactNode;
}

/**
 * Кнопки «+ …» и их формы, как details.addbox у бэкенда. Кнопки стоят на месте,
 * а форма плавно раскрывается под ними во всю ширину — соседние блоки не прыгают.
 */
export function useAddBoxes(items: AddItem[]) {
  const [open, setOpen] = useState<string | null>(null);
  const [last, setLast] = useState<string | null>(null);
  const shown = items.find((i) => i.key === (open ?? last));
  const toggle = (key: string) => {
    setLast(key);
    setOpen(open === key ? null : key);
  };
  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (shown && (await shown.onSubmit())) setOpen(null);
  };
  const buttons = items.map((i) => (
    <Button
      key={i.key}
      type="button"
      size="sm"
      variant={i.primary ? "primary" : "secondary"}
      aria-expanded={open === i.key}
      onClick={() => toggle(i.key)}
    >
      {i.label}
    </Button>
  ));
  const panel = (
    <Collapse open={!!open && !!shown}>
      {shown && (
        <form
          onSubmit={send}
          className="mt-3 grid max-w-xl gap-3 rounded-card border border-line bg-surface2/60 p-3.5"
        >
          {shown.content}
          <div>
            <Button type="submit" size="sm" variant="primary" disabled={shown.pending}>
              {shown.submit ?? "Добавить"}
            </Button>
          </div>
        </form>
      )}
    </Collapse>
  );
  return { buttons, panel };
}
