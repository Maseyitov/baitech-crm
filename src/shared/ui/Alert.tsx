import type { ReactNode } from "react";
import { CircleAlert, Info, TriangleAlert } from "lucide-react";
import { cn } from "@/shared/lib/cn";

const tones = {
  bad: { box: "border-[#edb9b3] bg-bad-soft text-bad", icon: CircleAlert },
  warn: { box: "border-[#e8cf98] bg-warn-soft text-[#6e4300]", icon: TriangleAlert },
  info: { box: "border-[#bcd3e8] bg-info-soft text-[#234a6e]", icon: Info },
};

export function Alert({
  tone = "bad",
  title,
  children,
}: {
  tone?: keyof typeof tones;
  title?: string;
  children: ReactNode;
}) {
  const { box, icon: Icon } = tones[tone];
  return (
    <div
      role="alert"
      className={cn("flex gap-2.5 rounded-ctl border px-3 py-2.5 text-[13.5px]", box)}
    >
      <Icon size={18} className="mt-px flex-none" />
      <div className="min-w-0">
        {title && <b className="block font-semibold">{title}</b>}
        {children}
      </div>
    </div>
  );
}
