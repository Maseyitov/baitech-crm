import type { ReactNode } from "react";
import { usePermission } from "@/entities/session";
import { accessQueries, estimateQueries, memberQueries } from "@/entities/project";
import { commentQueries, eventQueries } from "@/entities/site";
import { Card, CardTitle } from "@/shared/ui";
import { DictionaryTab } from "@/widgets/dictionary";
import { commentConfig, projectEventConfig } from "@/widgets/site-work";
import { useProject, useProjectScope } from "../model/context";
import { accessConfig, estimateConfig, memberConfig } from "../scoped";
import { PassportTab } from "./PassportTab";

/** Блок вкладки: карточка с заголовком, как «Договоры объекта» на бэкенде. */
export function ProjectSection({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <Card>
      {title && <CardTitle>{title}</CardTitle>}
      {children}
    </Card>
  );
}

/**
 * Список другого раздела, отфильтрованный по открытому объекту, в карточке с заголовком.
 * perm — блок виден только с этим правом.
 */
export function ScopedBox({
  title,
  perm = "projects.view",
  render,
}: {
  /** Без заголовка — без карточки (содержимое само в карточке). */
  title?: string;
  perm?: string;
  render: (fixed: { project: number }) => ReactNode;
}) {
  const fixed = useProjectScope();
  if (!usePermission(perm)) return null;
  if (!title) return render(fixed);
  return <ProjectSection title={title}>{render(fixed)}</ProjectSection>;
}

export function ProjectPassport() {
  return (
    <ProjectSection>
      <PassportTab project={useProject().id} />
    </ProjectSection>
  );
}

export function ProjectMembers() {
  return (
    <ProjectSection title="Команда объекта">
      <DictionaryTab config={memberConfig} queries={memberQueries} fixed={useProjectScope()} />
    </ProjectSection>
  );
}

export function EstimateFiles() {
  return (
    <ProjectSection title="Файлы смет">
      <DictionaryTab config={estimateConfig} queries={estimateQueries} fixed={useProjectScope()} />
    </ProjectSection>
  );
}

export function ProjectAccess() {
  return (
    <ProjectSection title="Доступ к разделам">
      <DictionaryTab config={accessConfig} queries={accessQueries} fixed={useProjectScope()} />
    </ProjectSection>
  );
}

export function ProjectComments() {
  return (
    <ProjectSection title="Комментарии">
      <DictionaryTab config={commentConfig} queries={commentQueries} fixed={useProjectScope()} />
    </ProjectSection>
  );
}

export function ProjectHistory() {
  return (
    <ProjectSection title="История объекта">
      <DictionaryTab config={projectEventConfig} queries={eventQueries} fixed={useProjectScope()} />
    </ProjectSection>
  );
}
