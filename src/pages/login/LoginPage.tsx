import { LoginForm } from "@/features/auth";
import logo from "@/shared/assets/logo-dark-bg.png";
import { isNewYearSeason } from "@/shared/lib/season";
import { cn } from "@/shared/lib/cn";
import { Snow } from "@/shared/ui";

const stages = [
  "Обращение и коммерческое предложение",
  "Смета и договор",
  "Проектирование и снабжение",
  "Монтаж, испытания, пусконаладка",
  "ПТО, акты и расчёты с исполнителями",
  "Финансовое закрытие объекта",
];

export function LoginPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-[5fr_6fr]">
      <aside className="relative flex flex-col justify-between overflow-hidden border-b-6 border-green p-6 text-white bg-grid-navy lg:p-12">
        <div className="pointer-events-none absolute -bottom-40 -left-30 size-105 rounded-full bg-[radial-gradient(circle,rgb(31_209_127/0.28),transparent_68%)]" />
        <div className="relative">
          <div className={cn("relative w-fit", isNewYearSeason() && "ny-hat ny-hat-lg")}>
            <img
              src={logo}
              alt="БАЙТЕХ — умные технологии в системе безопасности"
              className="mb-3 h-16 lg:mb-6 lg:h-23"
            />
          </div>
          <p className="max-w-110 text-base text-side-ink">
            Единая система управления инженерными объектами: от обращения клиента до финансового
            закрытия.
          </p>
        </div>
        <ol className="relative hidden list-decimal pl-4.5 text-sm leading-[1.9] text-side-ink lg:block">
          {stages.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </aside>

      <main className="flex items-center justify-center px-4 py-8 lg:px-10">
        <div className="w-full max-w-105">
          <h1 className="text-[22px] text-navy">Вход в систему</h1>
          <p className="mt-1.5 mb-5 text-muted">Введите рабочий email и пароль.</p>
          <div className="rounded-card border border-line bg-surface p-6 shadow-card">
            <LoginForm />
          </div>
        </div>
      </main>
      <Snow />
    </div>
  );
}
