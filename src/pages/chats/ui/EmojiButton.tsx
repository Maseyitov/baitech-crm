import { useEffect, useRef, useState } from "react";
import { Smile } from "lucide-react";
import { cn } from "@/shared/lib/cn";

const EMOJI =
  "👍 👌 🙏 👏 🤝 💪 ✅ ❌ 😀 😂 😊 😉 😍 🤔 😅 😢 😡 😎 🙌 🔥 ⚡ ⚠️ ❗ ❓ 📌 📎 📷 📄 📦 🚚 🏗️ 🔧 🛠️ 🧱 ⏰ 📅 💰 👀 🎉 ❤️".split(
    " ",
  );

/** Кнопка с панелью эмодзи: вставляет выбранный знак в позицию курсора. */
export function EmojiButton({ onPick }: { onPick: (emoji: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (
        e instanceof KeyboardEvent
          ? e.key === "Escape" || e.key === "Enter"
          : !ref.current?.contains(e.target as Node)
      )
        setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);
  return (
    <div ref={ref} className="relative flex-none">
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => setOpen((v) => !v)}
        aria-label="Эмодзи"
        aria-expanded={open}
        title="Эмодзи"
        className={cn(
          "grid size-11 cursor-pointer place-items-center rounded-full text-muted transition-colors hover:bg-surface2 hover:text-ink",
          open && "bg-surface2 text-green",
        )}
      >
        <Smile size={21} />
      </button>
      {open && (
        <div
          role="listbox"
          aria-label="Эмодзи"
          className="menu-in absolute bottom-full left-0 z-30 mb-2 grid w-[17.5rem] [transform-origin:bottom_left] grid-cols-8 gap-0.5 rounded-xl border border-line bg-surface p-1.5 shadow-[0_2px_6px_rgb(14_46_91/0.08),0_18px_40px_-16px_rgb(14_46_91/0.35)]"
        >
          {EMOJI.map((e) => (
            <button
              key={e}
              type="button"
              role="option"
              aria-selected={false}
              onMouseDown={(ev) => ev.preventDefault()}
              onClick={() => onPick(e)}
              className="grid aspect-square cursor-pointer place-items-center rounded-lg text-xl hover:bg-surface2"
            >
              {e}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
