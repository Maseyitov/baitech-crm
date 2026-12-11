import { useState } from "react";
import { Outlet, useLocation, useMatches } from "react-router";
import { Dialog } from "radix-ui";
import { Menu, X } from "lucide-react";
import { Sidebar } from "./Sidebar";
import { UserMenu } from "./UserMenu";
import { GlobalSearch } from "@/features/global-search";

const usePageTitle = () => {
  const matches = useMatches();
  // Берём заголовок ближайшего маршрута, у которого он есть (вкладки наследуют заголовок раздела).
  const withTitle = matches.findLast((m) => (m.handle as { title?: string } | undefined)?.title);
  return (withTitle?.handle as { title: string } | undefined)?.title ?? "";
};

export function AppLayout() {
  const title = usePageTitle();
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  return (
    <div className="flex min-h-screen">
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
        <header className="sticky top-0 z-20 flex items-center gap-2.5 border-b border-line bg-white/85 px-4 py-2.5 backdrop-blur-md sm:px-5">
          <button
            onClick={() => setMenuOpen(true)}
            className="grid size-11 cursor-pointer place-items-center rounded-ctl hover:bg-surface2 lg:hidden"
            aria-label="Открыть меню"
          >
            <Menu size={22} />
          </button>
          <h1 className="truncate text-[17px]">{title}</h1>
          <div className="flex flex-1 justify-end">
            <div className="hidden w-full max-w-[320px] md:block">
              <GlobalSearch />
            </div>
          </div>
          <UserMenu />
        </header>
        <main key={pathname} className="w-full max-w-[1500px] p-4 sm:p-5">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
