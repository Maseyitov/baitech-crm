import { crudApi } from "@/shared/api";
import { crudQueries } from "@/shared/lib/crudQueries";
import type { Crew, CrewCompany, CrewMember, ProjectTeam, TeamPayment } from "./types";

type Input<T> = Partial<Omit<T, "id" | "created_by" | "created_at">>;

export const crewQueries = crudQueries(
  "crews",
  crudApi<Crew, Input<Omit<Crew, "projects">>>("/crews/"),
);
export const crewCompanyQueries = crudQueries(
  "crew-companies",
  crudApi<CrewCompany, Input<Omit<CrewCompany, "name_key">>>("/crew-companies/"),
);
export const crewMemberQueries = crudQueries(
  "crew-members",
  crudApi<CrewMember, Input<CrewMember>>("/crew-members/"),
);
export const projectTeamQueries = crudQueries(
  "project-teams",
  crudApi<ProjectTeam, { project: number; team: number }>("/project-teams/"),
);
export const teamPaymentQueries = crudQueries(
  "team-payments",
  crudApi<TeamPayment, Input<TeamPayment>>("/team-payments/"),
);
