import { Suspense, useState } from "react";
import { Outlet, useLocation, useMatches } from "react-router";
import { Dialog } from "radix-ui";
import { Menu, Search, X } from "lucide-react";
import { Sidebar } from "./Sidebar";
import { UserMenu } from "./UserMenu";
import { GlobalSearch } from "@/features/global-search";
import { isSectionActive, sections } from "@/shared/config/sections";
import { Snow } from "@/shared/ui";
import { BottomNav } from "./BottomNav";
import { FullscreenButton, FullscreenPill } from "./Fullscreen";
import { LangToggle } from "./LangToggle";
import { Notifications } from "./Notifications";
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

export function AppLayout() {
  const title = usePageTitle();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { pathname } = useLocation();

  return (
    <div className="flex min-h-screen">
      <TopProgress />
      <aside className="nav-scroll sticky top-0 hidden h-screen w-62 flex-none overflow-y-auto bg-grid-navy lg:block">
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
        <header className="sticky top-0 z-20 flex min-h-[60px] items-center gap-1.5 border-b border-line bg-topbar px-3 py-2 backdrop-blur-md sm:gap-2.5 sm:px-6">
          <button
            onClick={() => setMenuOpen(true)}
            className="grid size-11 cursor-pointer place-items-center rounded-ctl hover:bg-surface2 max-sm:hidden lg:hidden"
            aria-label="Открыть меню"
          >
            <Menu size={22} />
          </button>
          <h1 className="truncate text-[17px]">{title}</h1>
          {/* Слот поиска: занимает свободное место, а само поле прижато вправо —
              при фокусе оно удлиняется влево, соседние кнопки не двигаются. */}
          <div className="relative hidden h-10 min-w-0 flex-1 md:block">
            <div className="absolute top-0 right-0 z-10 w-[min(100%,360px)] transition-[width] duration-300 ease-out focus-within:w-[min(560px,calc(100vw-470px))] lg:focus-within:w-[min(560px,calc(100vw-720px))]">
              <GlobalSearch />
            </div>
          </div>
          <div className="flex-1 md:hidden" />
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="grid size-9 flex-none cursor-pointer place-items-center rounded-full border border-line text-muted hover:text-ink md:hidden"
            aria-label="Поиск"
          >
            <Search size={17} />
          </button>
          {searchOpen && (
            <div className="search-in absolute inset-0 z-30 flex items-center gap-2 bg-topbar px-3 backdrop-blur-md md:hidden">
              <div className="min-w-0 flex-1">
                <GlobalSearch autoFocus onPick={() => setSearchOpen(false)} />
              </div>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="grid size-10 flex-none cursor-pointer place-items-center rounded-full text-muted hover:bg-surface2 hover:text-ink"
                aria-label="Закрыть поиск"
              >
                <X size={20} />
              </button>
            </div>
          )}
          <QuickCreate />
          <Notifications />
          <div className="hidden sm:block">
            <LangToggle />
          </div>
          <ThemeToggle />
          <FullscreenButton />
          <UserMenu />
        </header>
        <main
          key={pageKey(pathname)}
          className="page-in mx-auto w-full max-w-[1760px] p-4 pb-[calc(84px+env(safe-area-inset-bottom))] sm:p-5 sm:pb-[calc(84px+env(safe-area-inset-bottom))] lg:px-7 lg:pt-6 lg:pb-10"
        >
          {/* Раздел грузится отдельным файлом — пока он качается, показываем заглушку */}
          <Suspense fallback={<div className="h-48 animate-pulse rounded-2xl bg-surface2" />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
      <BottomNav onMenu={() => setMenuOpen(true)} />
      <FullscreenPill />
      <Snow />
    </div>
  );
}
