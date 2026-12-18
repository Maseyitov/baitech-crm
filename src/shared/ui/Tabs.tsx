import { useCallback, useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/shared/lib/cn";

/**
 * Полоса вкладок. Вкладок много, поэтому полосу можно двигать:
 * мышкой (зажать и тянуть), колесом, стрелками по краям и тонким скроллом снизу.
 * Выбранная вкладка сама встаёт в середину полосы.
 */
export function Tabs({
  items,
  className,
}: {
  items: { to: string; label: string; end?: boolean }[];
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const drag = useRef({ x: 0, left: 0, moved: false, down: false });
  const [edge, setEdge] = useState({ left: false, right: false, pos: 0, size: 1 });
  const { pathname } = useLocation();
  const [bar, setBar] = useState<{ left: number; width: number } | null>(null);

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const a = el.querySelector<HTMLElement>('[aria-current="page"]');
    setBar((b) =>
      !a
        ? null
        : b?.left === a.offsetLeft && b.width === a.offsetWidth
          ? b
          : { left: a.offsetLeft, width: a.offsetWidth },
    );
    setEdge({
      left: el.scrollLeft > 2,
      right: el.scrollLeft + el.clientWidth < el.scrollWidth - 2,
      pos: el.scrollWidth > el.clientWidth ? el.scrollLeft / el.scrollWidth : 0,
      size: el.scrollWidth ? el.clientWidth / el.scrollWidth : 1,
    });
  }, []);

  // Активная вкладка — в середину полосы, а не к самому краю. При открытии страницы — сразу,
  // без анимации, чтобы полоса не ехала у человека на глазах; при переходе — плавно.
  const first = useRef(true);
  useEffect(() => {
    const el = ref.current;
    const a = el?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!el || !a) return setBar(null);
    setBar({ left: a.offsetLeft, width: a.offsetWidth });
    el.scrollTo({
      left: a.offsetLeft - (el.clientWidth - a.offsetWidth) / 2,
      behavior: first.current ? "instant" : "smooth",
    });
    first.current = false;
  }, [pathname]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    // Колесо мыши крутит полосу вбок.
    const wheel = (e: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      ro.disconnect();
      el.removeEventListener("wheel", wheel);
    };
  }, [update, items.length]);

  const by = (dir: number) => {
    const el = ref.current;
    el?.scrollBy({ left: dir * el.clientWidth * 0.6, behavior: "smooth" });
  };

  const arrow = (dir: -1 | 1, show: boolean) => (
    <button
      type="button"
      aria-label={dir < 0 ? "Прокрутить вкладки влево" : "Прокрутить вкладки вправо"}
      tabIndex={-1}
      onClick={() => by(dir)}
      className={cn(
        "absolute top-0 bottom-1 z-[1] flex w-10 items-center text-muted transition-opacity hover:text-ink",
        dir < 0
          ? "left-0 justify-start bg-linear-to-r from-bg from-55% to-transparent"
          : "right-0 justify-end bg-linear-to-l from-bg from-55% to-transparent",
        show ? "opacity-100" : "pointer-events-none opacity-0",
      )}
    >
      {dir < 0 ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
    </button>
  );

  return (
    <div className={cn("relative mb-4", className)}>
      {arrow(-1, edge.left)}
      <nav
        ref={ref}
        onScroll={update}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || e.button !== 0) return;
          drag.current = { x: e.clientX, left: ref.current!.scrollLeft, moved: false, down: true };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d.down) return;
          const dx = e.clientX - d.x;
          if (!d.moved && Math.abs(dx) < 5) return;
          if (!d.moved) ref.current!.setPointerCapture(e.pointerId);
          d.moved = true;
          ref.current!.scrollLeft = d.left - dx;
        }}
        onPointerUp={() => {
          drag.current.down = false;
        }}
        onPointerCancel={() => {
          drag.current.down = false;
        }}
        // После перетаскивания клик по вкладке не срабатывает.
        onClickCapture={(e) => {
          if (drag.current.moved) {
            e.preventDefault();
            e.stopPropagation();
            drag.current.moved = false;
          }
        }}
        onDragStart={(e) => e.preventDefault()}
        className={cn(
          // Отступ под стрелки постоянный (scroll-padding), а не появляется вместе с ними —
          // иначе вкладки дёргаются вбок, когда полоса прокручивается.
          "tabs-scroll relative flex cursor-grab scroll-px-10 gap-1 overflow-x-auto border-b border-line select-none active:cursor-grabbing",
        )}
      >
        {items.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.end}
            draggable={false}
            className={({ isActive }) =>
              cn(
                "-mb-px rounded-t-lg border-b-3 border-transparent px-4 py-3 text-[14.5px] font-[550] whitespace-nowrap text-ink/80 transition-colors hover:bg-surface2/70 hover:text-ink",
                isActive && "font-bold text-ink",
              )
            }
          >
            {t.label}
          </NavLink>
        ))}
        {bar && (
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-0 h-[3px] rounded-full bg-green transition-[left,width] duration-300 ease-[cubic-bezier(0.2,0.7,0.2,1)]"
            style={{ left: bar.left, width: bar.width }}
          />
        )}
      </nav>
      {arrow(1, edge.right)}
      {edge.size < 1 && (
        <div className="pointer-events-none absolute right-0 bottom-0 left-0 h-[3px]">
          <i
            className="absolute inset-y-0 rounded-full bg-muted/40"
            style={{ left: `${edge.pos * 100}%`, width: `${edge.size * 100}%` }}
          />
        </div>
      )}
    </div>
  );
}
