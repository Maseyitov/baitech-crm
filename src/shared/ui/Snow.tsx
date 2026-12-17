import { useEffect, useRef, useState } from "react";
import { isNewYearSeason } from "@/shared/lib/season";
import { cn } from "@/shared/lib/cn";

interface Flake {
  x: number;
  y: number;
  r: number;
  v: number;
  a: number;
  s: number;
}

const OFF_KEY = "snow-off";
const readOff = () => {
  try {
    return localStorage.getItem(OFF_KEY) === "1";
  } catch {
    return false;
  }
};

/** Новогодний снег (1 декабря – 20 января). Кнопка ❄ внизу слева выключает его, выбор запоминается. */
export function Snow() {
  const [season] = useState(isNewYearSeason);
  const [off, setOff] = useState(readOff);
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (!season || off || reduce || !cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    let W = 0,
      H = 0,
      raf = 0,
      last = performance.now();
    let flakes: Flake[] = [];
    const make = (anyY: boolean): Flake => ({
      x: Math.random() * W,
      y: anyY ? Math.random() * H : -10,
      r: 1 + Math.random() * 2.8,
      v: 25 + Math.random() * 45,
      a: Math.random() * 6.28,
      s: 0.4 + Math.random() * 0.9,
    });
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = innerWidth;
      H = innerHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(110, Math.max(35, W / 14)));
      while (flakes.length < n) flakes.push(make(true));
      flakes = flakes.slice(0, n);
    };
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
      last = t;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "rgba(255,255,255,.92)";
      ctx.shadowColor = "rgba(30,60,110,.45)";
      ctx.shadowBlur = 3;
      flakes.forEach((f, i) => {
        f.y += f.v * dt * (0.6 + f.r / 3);
        f.a += f.s * dt;
        f.x += Math.sin(f.a) * 18 * dt;
        if (f.y > H + 6) {
          flakes[i] = make(false);
          return;
        }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, 6.283);
        ctx.fill();
      });
    };
    const start = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      ctx.clearRect(0, 0, W, H);
    };
    const onVis = () => (document.hidden ? stop() : start());
    resize();
    start();
    addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      stop();
      removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [season, off]);

  if (!season) return null;
  const toggle = () => {
    try {
      localStorage.setItem(OFF_KEY, off ? "0" : "1");
    } catch {
      /* без хранилища выбор живёт до перезагрузки */
    }
    setOff(!off);
  };
  return (
    <>
      {!off && (
        <canvas
          ref={ref}
          aria-hidden
          className="pointer-events-none fixed inset-0 z-[9990] h-screen w-screen print:hidden"
        />
      )}
      <button
        type="button"
        onClick={toggle}
        aria-label="Снег"
        title={off ? "Включить снег" : "Выключить снег"}
        className={cn(
          "fixed bottom-3.5 left-3.5 z-[9991] size-[34px] cursor-pointer rounded-full border border-white/50 bg-navy/85 text-[17px] leading-none text-white opacity-75 shadow-[0_2px_8px_rgb(0_0_0/0.25)] hover:opacity-100 max-lg:bottom-[calc(70px+env(safe-area-inset-bottom))] max-sm:hidden print:hidden",
          off && "line-through opacity-45",
        )}
      >
        ❄
      </button>
    </>
  );
}
