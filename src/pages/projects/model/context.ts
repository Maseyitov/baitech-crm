import { useOutletContext } from "react-router";
import type { Project } from "@/entities/project";

export interface ProjectOutlet {
  project: Project;
  /** Место в шапке объекта под подзаголовок и кнопку вкладки. */
  slot: HTMLDivElement | null;
}

/** Объект, открытый в карточке: вкладки получают его из Outlet. */
export const useProject = () => useOutletContext<ProjectOutlet>().project;

export const useHeaderSlot = () => useOutletContext<ProjectOutlet>().slot;

/** Фильтр списков внутри карточки. */
export const useProjectScope = () => ({ project: useProject().id });

/** Вкладка карточки объекта. path "" — «Главное». */
export interface ProjectTabDef {
  path: string;
  label: string;
  perm?: string;
}
