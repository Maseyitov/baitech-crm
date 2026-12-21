import { useEffect, useState } from "react";
import { Maximize, Minimize } from "lucide-react";
import { cn } from "@/shared/lib/cn";

const FS_KEY = "bt-fs";
const canFs = typeof document !== "undefined" && !!document.documentElement.requestFullscreen;
const isFs = () => !!document.fullscreenElement;
const wantFs = () => {
  try {
    return localStorage.getItem(FS_KEY) === "1";
  } catch {
    return false;
  }
};
const remember = (on: boolean) => {
  try {
    if (on) localStorage.setItem(FS_KEY, "1");
    else localStorage.removeItem(FS_KEY);
  } catch {
    /* без хранилища просто не запоминаем */
  }
};
const enter = () => document.documentElement.requestFullscreen?.().catch(() => {});

function useFullscreen() {
  const [on, setOn] = useState(isFs);
  useEffect(() => {
    let unloading = false;
    const onUnload = () => (unloading = true);
    const onChange = () => {
      // Человек сам вышел (Escape): больше не предлагаем вернуться. Перезагрузка выходом не считается.
      if (!isFs() && !unloading && document.visibilityState === "visible") remember(false);
      setOn(isFs());
    };
    document.addEventListener("fullscreenchange", onChange);
    window.addEventListener("pagehide", onUnload);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      window.removeEventListener("pagehide", onUnload);
    };
  }, []);
  return on;
}

/** Кнопка полного экрана в верхней панели (на телефонах скрыта, как у бэкенда). */
export function FullscreenButton() {
  const on = useFullscreen();
  if (!canFs) return null;
  const label = on ? "Свернуть из полного экрана" : "Полный экран";
  const Icon = on ? Minimize : Maximize;
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={() => {
        if (isFs()) {
          remember(false);
          void document.exitFullscreen().catch(() => {});
        } else {
          remember(true);
          void enter();
        }
      }}
      className={cn(
        "hidden size-9 flex-none cursor-pointer place-items-center rounded-full border border-line text-ink transition-colors hover:bg-surface2 sm:grid",
        on && "border-green/55 text-green",
      )}
    >
      <Icon size={17} />
    </button>
  );
}

/** После перезагрузки браузер выходит из полного экрана: предлагаем вернуться одним нажатием. */
export function FullscreenPill() {
  const on = useFullscreen();
  if (!canFs || on || !wantFs()) return null;
  return (
    <button
      type="button"
      onClick={() => void enter()}
      className="fixed right-4 bottom-[calc(76px+env(safe-area-inset-bottom))] z-50 min-h-10 animate-[bt-in_.3s_ease_both] cursor-pointer rounded-full border border-green-dark bg-linear-to-b from-[#07a65a] to-green px-4 text-[13.5px] font-semibold text-white shadow-[0_10px_28px_-10px_rgb(0_0_0/0.55)] hover:brightness-105 lg:bottom-4.5"
    >
      Вернуться в полный экран
    </button>
  );
}
