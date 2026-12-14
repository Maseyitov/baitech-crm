import { useEffect, useState } from "react";
import { useIsFetching, useIsMutating } from "@tanstack/react-query";

/** Зелёная полоса загрузки сверху экрана, пока идут запросы к серверу. */
export function TopProgress() {
  const busy = useIsFetching() + useIsMutating() > 0;
  const [phase, setPhase] = useState<"idle" | "run" | "done">("idle");

  useEffect(() => {
    if (busy) {
      // короткие запросы (до 150 мс) полосу не показывают
      const t = setTimeout(() => setPhase("run"), 150);
      return () => clearTimeout(t);
    }
    const t1 = setTimeout(() => setPhase((p) => (p === "run" ? "done" : p)), 0);
    const t2 = setTimeout(() => setPhase("idle"), 450);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [busy]);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-[2000] h-[3px] bg-linear-to-r from-green to-glow shadow-[0_0_10px_rgb(31_209_127/0.7)]"
      style={{
        width: phase === "run" ? "85%" : phase === "done" ? "100%" : "0%",
        opacity: phase === "idle" ? 0 : 1,
        transition:
          phase === "run"
            ? "width 8s cubic-bezier(.1,.7,.2,1)"
            : phase === "done"
              ? "width .2s ease-out, opacity .2s .2s"
              : "none",
      }}
    />
  );
}
