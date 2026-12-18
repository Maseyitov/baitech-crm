import { Navigate, useSearchParams } from "react-router";
import { projectQueries } from "@/entities/project";
import { DictionaryTab } from "@/widgets/dictionary";
import { projectConfig } from "./configs";
import { ProjectCards } from "./ui/ProjectCards";
import { ViewToggle } from "./ui/ViewToggle";

export function ProjectsPage() {
  const [params] = useSearchParams();
  if (params.get("create") === "1") return <Navigate to="/projects/new" replace />;
  return (
    <div className="space-y-3">
      <ViewToggle />
      {params.get("view") === "table" ? (
        <DictionaryTab config={projectConfig} queries={projectQueries} />
      ) : (
        <ProjectCards />
      )}
    </div>
  );
}
export { ProjectPage } from "./ProjectPage";
export { NewProjectPage } from "./NewProjectPage";
export type { ProjectTabDef } from "./model/context";
export { ProjectOverview } from "./ui/Overview";
export { ProjectGpr } from "./ui/Gpr";
export { ProjectSchedule } from "./ui/Schedule";
export { DesignStages } from "./ui/DesignStages";
export { EstimateTotals, FinanceTotals } from "./ui/Totals";
export {
  EstimateFiles,
  ProjectAccess,
  ProjectComments,
  ProjectHistory,
  ProjectMembers,
  ProjectPassport,
  ProjectSection,
  ScopedBox,
} from "./ui/LocalTabs";
export { ClientView } from "./ui/ClientView";
export { TrialChips } from "./ui/TrialChips";
export { MobChecklist } from "./ui/MobChecklist";
export { RemarksBoard } from "./ui/RemarksBoard";
export { BlockersBoard } from "./ui/BlockersBoard";
export {
  CommentsBoard,
  DocumentsBoard,
  HistoryBoard,
  MaterialsBoard,
  PtoBoard,
  SectionsBoard,
  StagesBoard,
  SystemsBoard,
  TasksBoard,
} from "./ui/WorkLists";
export { PassportBoard } from "./ui/PassportBoard";
export { PlanBoard, TrialsBoard } from "./ui/PlanBoards";
export { TeamBoard } from "./ui/TeamBoard";
