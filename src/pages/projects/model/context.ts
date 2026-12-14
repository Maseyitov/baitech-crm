import { useOutletContext } from "react-router";
import type { Project } from "@/entities/project";

/** Объект, открытый в карточке: вкладки получают его из Outlet. */
export const useProject = () => useOutletContext<Project>();

/** Фильтр списков внутри карточки. */
export const useProjectScope = () => ({ project: useProject().id });

/** Вкладка карточки объекта. path "" — «Главное». */
export interface ProjectTabDef {
  path: string;
  label: string;
  perm?: string;
}
