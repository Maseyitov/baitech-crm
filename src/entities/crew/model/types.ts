import type { Decimal } from "@/shared/api";

/** Монтажная группа (команда). projects — объекты, куда её отправили. */
export interface Crew {
  id: number;
  name: string;
  specialty: string;
  created_at: string;
  chief: number | null;
  created_by: number | null;
  projects: number[];
}

/** Сторонняя компания в составе команды. */
export interface CrewCompany {
  id: number;
  name: string;
  name_key: string;
  lead_name: string;
  lead_phone: string;
  group: number;
}

/** Участник: наш сотрудник (user) или человек из другой компании (company). */
export interface CrewMember {
  id: number;
  kind: string;
  name: string;
  phone: string;
  is_lead: boolean;
  duty: string;
  group: number;
  user: number | null;
  company: number | null;
}

/** Отправка команды на объект. */
export interface ProjectTeam {
  id: number;
  sent_at: string;
  project: number;
  team: number;
  sent_by: number | null;
}

/** Аванс, выплата или удержание команде. */
export interface TeamPayment {
  id: number;
  kind: string;
  amount: Decimal;
  paid_at: string;
  comment: string;
  created_at: string;
  team: number;
  created_by: number | null;
}
