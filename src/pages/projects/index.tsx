import { projectQueries } from "@/entities/project";
import { DictionaryTab } from "@/widgets/dictionary";
import { projectConfig } from "./configs";

export const ProjectsPage = () => <DictionaryTab config={projectConfig} queries={projectQueries} />;
export { ProjectPage } from "./ProjectPage";
