import type { ReactNode } from "react";

/** Шапка страницы как card.accent у бэкенда: заголовок, подпись и кнопки справа. */
export function HeadCard({
  title,
  subtitle,
  actions,
  below,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  /** Под шапкой во всю ширину — например, раскрывающаяся форма. */
  below?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-card border border-t-4 border-line border-t-accent-line bg-surface px-5 py-4 shadow-card max-sm:px-4 max-sm:py-3">
      <div className="min-w-0 flex-1">
        <h2 className="font-head text-[22px] leading-tight font-bold max-sm:text-[19px]">
          {title}
        </h2>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      {below && <div className="-mt-3 basis-full">{below}</div>}
    </div>
  );
}
