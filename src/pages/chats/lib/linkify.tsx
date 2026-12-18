import type { ReactNode } from "react";

// Ссылки (http, https, www.) и телефоны (+996 700 123 456, 0700123456).
const TOKEN =
  /(https?:\/\/[^\s<]+[^\s<.,:;"')\]!?]|www\.[^\s<]+[^\s<.,:;"')\]!?]|\+?\d[\d\s()-]{7,}\d)/g;

function mark(text: string, q: string, key: string): ReactNode[] {
  if (!q) return [text];
  const re = new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
  return text.split(re).map((p, i) =>
    i % 2 ? (
      <mark key={`${key}-${i}`} className="rounded-sm bg-mark px-0.5 text-inherit">
        {p}
      </mark>
    ) : (
      p
    ),
  );
}

/** Текст сообщения: ссылки и телефоны кликабельны, найденное при поиске подсвечено. */
export function richText(text: string, q = ""): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    const raw = m[0];
    const at = m.index ?? 0;
    const digits = raw.replace(/\D/g, "");
    const isUrl = /^(https?:|www\.)/i.test(raw);
    if (!isUrl && digits.length < 9) continue; // не телефон: суммы, даты
    out.push(...mark(text.slice(last, at), q, `t${at}`));
    const href = isUrl ? (raw.startsWith("www.") ? `https://${raw}` : raw) : `tel:+${digits}`;
    out.push(
      <a
        key={`l${at}`}
        href={href}
        {...(isUrl && { target: "_blank", rel: "noopener noreferrer" })}
        onClick={(e) => e.stopPropagation()}
        className="font-medium text-info underline decoration-info/40 underline-offset-2 hover:decoration-info"
      >
        {mark(raw, q, `m${at}`)}
      </a>,
    );
    last = at + raw.length;
  }
  out.push(...mark(text.slice(last), q, "end"));
  return out;
}
