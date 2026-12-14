import type { CSSProperties, ReactNode } from "react";
import { useReveal } from "@/shared/lib/motion";

/** Блок, который плавно всплывает, когда попадает на экран (index — задержка по очереди). */
export function Reveal({
  index = 0,
  className,
  children,
}: {
  index?: number;
  className?: string;
  children: ReactNode;
}) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} data-reveal className={className} style={{ "--i": index } as CSSProperties}>
      {children}
    </div>
  );
}
