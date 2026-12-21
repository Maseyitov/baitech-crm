import { cn } from "./cn";
import { useEffect, useRef, useState, type PointerEvent } from "react";

export const reducedMotion = () =>
  !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Счётчик 0 → значение за ~1 с (как на главной у бэкенда). */
export function useCountUp(to: number | undefined, duration = 1100) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (to == null) return;
    if (reducedMotion()) {
      const id = requestAnimationFrame(() => setV(to));
      return () => cancelAnimationFrame(id);
    }
    let raf = 0;
    let t0 = 0;
    const step = (t: number) => {
      if (!t0) t0 = t;
      const k = Math.min(1, (t - t0) / duration);
      setV(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, duration]);
  return to == null ? undefined : v;
}

/** Появление при прокрутке: элемент с data-reveal получает класс in, когда попадает на экран. */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reducedMotion() || !("IntersectionObserver" in window)) {
      el.classList.add("in");
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add("in");
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

/** «Прожектор»: передаёт координаты курсора в CSS-переменные --mx / --my (класс spotlight). */
export function spotlightMove(e: PointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
}

/** Живые часы: обновляются раз в 20 секунд. */
export function useClock(every = 20000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), every);
    return () => clearInterval(id);
  }, [every]);
  return now;
}

/** Карточка главной: скругление 16 px, «прожектор» под курсором, подъём при наведении у ссылок. */
export function dxCard(link = false) {
  return cn(
    "spotlight block h-full rounded-2xl border border-line bg-surface px-5 py-4.5 transition duration-250",
    link &&
      "hover:-translate-y-[3px] hover:border-green/55 hover:shadow-[0_14px_34px_-18px_rgb(14_46_91/0.45)]",
  );
}
