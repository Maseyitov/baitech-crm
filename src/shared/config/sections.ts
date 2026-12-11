import type { LucideIcon } from "lucide-react";
import {
  Boxes,
  BriefcaseBusiness,
  Building2,
  ClipboardList,
  HardHat,
  LayoutDashboard,
  ListChecks,
  MessagesSquare,
  Package,
  ShoppingCart,
  BookOpen,
  UsersRound,
  Wallet,
} from "lucide-react";

export interface Section {
  path: string;
  title: string;
  icon: LucideIcon;
  /** Право из me.permissions, без которого пункт скрыт. Заполняется при подключении раздела. */
  perm?: string;
  /** Пункт виден, если есть хотя бы одно из прав. */
  anyPerm?: string[];
}

/** Разделы меню повторяют разделы API (Swagger). */
export const navGroups: { title: string; items: Section[] }[] = [
  {
    title: "Главное",
    items: [
      { path: "/dashboard", title: "Сводки", icon: LayoutDashboard },
      { path: "/projects", title: "Объекты", icon: Building2, perm: "projects.view" },
      { path: "/chats", title: "Чаты", icon: MessagesSquare },
    ],
  },
  {
    title: "Производство",
    items: [
      {
        path: "/site-work",
        title: "Работа на объекте",
        icon: HardHat,
        anyPerm: ["projects.view", "supply.view"],
      },
      {
        path: "/work-plan",
        title: "План работ и испытания",
        icon: ListChecks,
        perm: "projects.view",
      },
      {
        path: "/teams",
        title: "Бригады",
        icon: ClipboardList,
        anyPerm: ["projects.view", "fin.crewpay"],
      },
    ],
  },
  {
    title: "Снабжение и ресурсы",
    items: [
      { path: "/supply", title: "Снабжение", icon: ShoppingCart, perm: "supply.view" },
      { path: "/warehouse", title: "Склад и техника", icon: Boxes, perm: "supply.view" },
      { path: "/catalog", title: "Каталог товаров", icon: Package, perm: "products.view" },
    ],
  },
  {
    title: "Продажи и деньги",
    items: [
      { path: "/sales", title: "Продажи", icon: BriefcaseBusiness, perm: "sales.view" },
      {
        path: "/finance",
        title: "Финансы",
        icon: Wallet,
        anyPerm: ["fin.expenses", "fin.payments", "fin.docs", "fin.rewards", "fin.profit"],
      },
    ],
  },
  {
    title: "Администрирование",
    items: [
      { path: "/employees", title: "Сотрудники", icon: UsersRound, perm: "employees.view" },
      {
        path: "/references",
        title: "Справочники и журнал",
        icon: BookOpen,
        anyPerm: ["fin.rates", "projects.view", "employees.view", "audit.view"],
      },
    ],
  },
];

export const sections = navGroups.flatMap((g) => g.items);
