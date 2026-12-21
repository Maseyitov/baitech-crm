import { Badge, type BadgeTone } from "./Badge";

/** Статус из списка кодов: подпись и цвет. Неизвестный код показывается как есть. */
export function StatusBadge({
  options,
  tones,
  code,
}: {
  options: { code: string; label: string }[];
  tones: Record<string, BadgeTone>;
  code: string | null | undefined;
}) {
  if (!code) return <span className="text-muted">—</span>;
  return (
    <Badge tone={tones[code] ?? "neutral"}>
      {options.find((o) => o.code === code)?.label ?? code}
    </Badge>
  );
}
