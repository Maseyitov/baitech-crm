import dayjs from "dayjs";
import "dayjs/locale/ru";
import { useMe } from "@/entities/session";
import { labelOf, useMeta } from "@/entities/meta";

export function DashboardPage() {
  const { data: user } = useMe();
  const { data: meta } = useMeta();
  const firstName = user?.full_name.split(/\s+/)[1] ?? user?.full_name;
  const position = [labelOf(meta?.roles, user?.role), ...(user?.job_titles ?? [])]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="space-y-4">
      <section className="relative overflow-hidden rounded-[18px] px-6 py-6 text-white shadow-[0_18px_40px_-22px_rgb(14_46_91/0.7)] bg-grid-navy">
        <div className="pointer-events-none absolute -top-30 -right-20 size-85 rounded-full bg-[radial-gradient(circle,rgb(31_209_127/0.34),transparent_68%)]" />
        <div className="relative">
          <p className="mb-1.5 font-head text-[13px] font-semibold text-glow first-letter:uppercase">
            {dayjs().locale("ru").format("dddd, D MMMM")}
          </p>
          <h2 className="text-2xl text-white">{firstName}, добро пожаловать</h2>
          <p className="mt-1.5 text-[13.5px] text-[#b9c8de]">
            {position}. Сводки появятся здесь, когда будет подключён раздел API «Сводки».
          </p>
        </div>
      </section>
    </div>
  );
}
