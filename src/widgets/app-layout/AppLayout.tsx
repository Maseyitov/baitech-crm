import { useState } from "react";
import { Outlet, useLocation, useMatches } from "react-router";
import { Dialog } from "radix-ui";
import { Menu, X } from "lucide-react";
import { Sidebar } from "./Sidebar";
import { UserMenu } from "./UserMenu";
import { GlobalSearch } from "@/features/global-search";
import { isSectionActive, sections } from "@/shared/config/sections";
import { Snow } from "@/shared/ui";
import { BottomNav } from "./BottomNav";
import { FullscreenButton, FullscreenPill } from "./Fullscreen";
import { QuickCreate } from "./QuickCreate";
import { ThemeToggle } from "./ThemeToggle";
import { TopProgress } from "./TopProgress";

const titleOf = (m: { handle: unknown } | undefined) =>
  (m?.handle as { title?: string } | undefined)?.title;

const usePageTitle = () => {
  const matches = useMatches();
  const { pathname } = useLocation();
  // Своя страница (карточка клиента, объекта) — её заголовок; вкладка раздела — название
  // пункта меню, как у бэкенда («Коммерческие предложения», а не «Продажи»).
  const own = titleOf(matches.at(-1));
  if (own) return own;
  const nav = sections.find((s) => isSectionActive(s, pathname));
  return nav?.title ?? titleOf(matches.findLast((m) => titleOf(m))) ?? "";
};

/**
 * Ключ страницы для анимации появления: раздел (и id карточки). Переход между
 * вкладками раздела не пересоздаёт страницу — плавно меняется только содержимое вкладки.
 */
const pageKey = (path: string) => {
  const [a = "", b = ""] = path.split("/").filter(Boolean);
  return /^\d+$/.test(b) ? `${a}/${b}` : a;
};

/**
 * Шапка страницы как у бэкенда (card accent с заголовком). У дашборда, карточек
 * (объект, клиент, команда…) и чатов своя шапка — там её нет.
 */
const hasPageHead = (path: string) =>
  !/\/\d+(\/|$)/.test(path) && !/^\/(dashboard|chats|profile|employees\/new)(\/|$)/.test(path);

function PageHead({ title }: { title: string }) {
  return (
    <div className="mb-3.5 rounded-card border border-t-4 border-line border-t-accent-line bg-surface px-5 py-4 shadow-card max-sm:px-4 max-sm:py-3">
      <h1 className="font-head text-[22px] leading-tight font-bold max-sm:text-[19px]">{title}</h1>
    </div>
  );
}

export function AppLayout() {
  const title = usePageTitle();
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  return (
    <div className="flex min-h-screen">
      <TopProgress />
      <aside className="sticky top-0 hidden h-screen w-62 flex-none [scrollbar-width:thin] [scrollbar-color:#34568c_transparent] overflow-y-auto bg-grid-navy lg:block">
        <Sidebar />
      </aside>

      <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-navy-deep/50 lg:hidden" />
          <Dialog.Content
            aria-describedby={undefined}
            className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] overflow-y-auto bg-grid-navy lg:hidden"
          >
            <Dialog.Title className="sr-only">Меню</Dialog.Title>
            <Dialog.Close
              className="absolute top-4 right-3 grid size-10 place-items-center rounded-ctl text-side-ink hover:bg-navy-act"
              aria-label="Закрыть меню"
            >
              <X size={20} />
            </Dialog.Close>
            <Sidebar onNavigate={() => setMenuOpen(false)} />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex min-h-[60px] items-center gap-2.5 border-b border-line bg-topbar px-3 py-2 backdrop-blur-md sm:px-6">
          <button
            onClick={() => setMenuOpen(true)}
            className="grid size-11 cursor-pointer place-items-center rounded-ctl hover:bg-surface2 lg:hidden"
            aria-label="Открыть меню"
          >
            <Menu size={22} />
          </button>
          <h1 className="truncate text-[17px]">{title}</h1>
          <div className="flex flex-1 justify-end">
            <div className="hidden w-full max-w-[300px] transition-[max-width] duration-300 focus-within:max-w-[440px] md:block">
              <GlobalSearch />
            </div>
          </div>
          <QuickCreate />
          <ThemeToggle />
          <FullscreenButton />
          <UserMenu />
        </header>
        <main
          key={pageKey(pathname)}
          className="page-in mx-auto w-full max-w-[1760px] p-4 pb-[calc(84px+env(safe-area-inset-bottom))] sm:p-5 sm:pb-[calc(84px+env(safe-area-inset-bottom))] lg:px-7 lg:pt-6 lg:pb-10"
        >
          {title && hasPageHead(pathname) && <PageHead title={title} />}
          <Outlet />
        </main>
      </div>
      <BottomNav onMenu={() => setMenuOpen(true)} />
      <FullscreenPill />
      <Snow />
    </div>
  );
}
