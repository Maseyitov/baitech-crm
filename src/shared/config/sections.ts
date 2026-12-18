import type { LucideIcon } from "lucide-react";
import {
  CircleDollarSign,
  Boxes,
  BriefcaseBusiness,
  Building2,
  CircleHelp,
  ClipboardList,
  FileCheck2,
  FileSignature,
  FileText,
  Flag,
  Gift,
  History,
  LayoutDashboard,
  LayoutGrid,
  ListChecks,
  MessagesSquare,
  Package,
  PieChart,
  ScrollText,
  ShoppingCart,
  RefreshCw,
  Wrench,
  UsersRound,
  Wallet,
  HardHat,
  Tags,
} from "lucide-react";

export interface Section {
  path: string;
  title: string;
  icon: LucideIcon;
  /** Право из me.permissions, без которого пункт скрыт. */
  perm?: string;
  /** Пункт виден, если есть хотя бы одно из прав. */
  anyPerm?: string[];
  /** Адреса, на которых пункт подсвечен как текущий (по умолчанию — path). */
  match?: string[];
}

const PV = "projects.view";
const FIN = ["fin.expenses", "fin.payments", "fin.profit"];

/** Меню повторяет меню бэкенда: те же группы, пункты и порядок. */
export const navGroups: { title: string; items: Section[] }[] = [
  {
    title: "Главное",
    items: [
      { path: "/dashboard", title: "Дашборд", icon: LayoutDashboard },
      { path: "/projects", title: "Объекты", icon: Building2, perm: PV },
      { path: "/tasks", title: "Задачи и графики", icon: ListChecks, perm: PV },
      { path: "/chats", title: "Чаты", icon: MessagesSquare },
      { path: "/activity", title: "Лента активности", icon: History, perm: PV },
    ],
  },
  {
    title: "Проектирование и производство",
    items: [
      { path: "/design", title: "Проектирование и ПТО", icon: ClipboardList, perm: PV },
      { path: "/systems", title: "Инженерные системы", icon: LayoutGrid, perm: PV },
      { path: "/documents", title: "Документооборот", icon: FileText, perm: PV },
      { path: "/acts", title: "Акты и АВР", icon: FileCheck2, perm: "fin.docs" },
      { path: "/remarks", title: "Комментарии и замечания", icon: Flag, perm: PV },
    ],
  },
  {
    title: "Снабжение и ресурсы",
    items: [
      { path: "/supply", title: "Снабжение", icon: ShoppingCart, perm: "supply.view" },
      { path: "/catalog", title: "Каталог товаров", icon: Package, perm: "products.view" },
      {
        path: "/warehouse",
        title: "Склад",
        icon: Boxes,
        perm: "supply.view",
        match: [
          "/warehouse/balance",
          "/warehouse/moves",
          "/warehouse/warehouses",
          "/warehouse/trips",
        ],
      },
      {
        path: "/warehouse/assets",
        title: "Инструмент и техника",
        icon: Wrench,
        perm: "supply.view",
      },
    ],
  },
  {
    title: "Бригады",
    items: [
      {
        path: "/teams",
        title: "Команда и бригады",
        icon: HardHat,
        anyPerm: [PV, "fin.crewpay"],
      },
      {
        path: "/references/rates",
        title: "Расценки",
        icon: CircleDollarSign,
        anyPerm: ["fin.rates", PV, "employees.view"],
        match: ["/references/rates", "/references/system-types", "/references/employee-types"],
      },
    ],
  },
  {
    title: "Продажи",
    items: [
      {
        path: "/sales/leads",
        title: "Клиенты и обращения",
        icon: UsersRound,
        perm: "sales.view",
        match: ["/sales/funnel", "/sales/leads", "/sales/clients"],
      },
      {
        path: "/sales/offers",
        title: "Коммерческие предложения",
        icon: Tags,
        perm: "sales.view",
      },
      {
        path: "/sales/contracts",
        title: "Договоры и сметы",
        icon: FileSignature,
        perm: "sales.view",
        match: ["/sales/contracts", "/sales/estimate"],
      },
    ],
  },
  {
    title: "Деньги",
    items: [
      {
        path: "/finance",
        title: "Финансы",
        icon: Wallet,
        anyPerm: [...FIN, "fin.docs"],
        match: ["/finance/expenses", "/finance/payments", "/finance/acts", "/finance/pay-kits"],
      },
      { path: "/finance/rewards", title: "Вознаграждения", icon: Gift, perm: "fin.rewards" },
      { path: "/finance/snapshots", title: "Прибыль", icon: PieChart, perm: "fin.profit" },
    ],
  },
  {
    title: "Администрирование",
    items: [
      {
        path: "/employees",
        title: "Сотрудники и доступ",
        icon: BriefcaseBusiness,
        perm: "employees.view",
      },
      {
        path: "/onec",
        title: "Обмен с 1С",
        icon: RefreshCw,
        anyPerm: ["access.manage", "fin.export"],
      },
      { path: "/references/audit", title: "Журнал", icon: ScrollText, perm: "audit.view" },
    ],
  },
  {
    title: "Помощь",
    items: [{ path: "/help", title: "Как пользоваться", icon: CircleHelp }],
  },
];

export const sections = navGroups.flatMap((g) => g.items);

/** Подсвечен ли пункт меню на текущем адресе. */
export const isSectionActive = (s: Section, pathname: string) =>
  (s.match ?? [s.path]).some((p) => pathname === p || pathname.startsWith(p + "/"));
