/** Готовность 0–100% полоской. */
export function Percent({ value }: { value: number }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="flex min-w-40 items-center gap-2">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface2">
        <div
          className={v >= 100 ? "h-full bg-green" : "h-full bg-info"}
          style={{ width: `${v}%` }}
        />
      </div>
      <span className="w-10 text-right text-sm tabular-nums">{v}%</span>
    </div>
  );
}
