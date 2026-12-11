import {
  blockerQueries,
  commentQueries,
  designQueries,
  documentQueries,
  eventQueries,
  inputItemQueries,
  materialUseQueries,
  mobItemQueries,
  projectStateQueries,
  ptoQueries,
  remarkQueries,
  stageQueries,
  systemProgressQueries,
  taskQueries,
} from "@/entities/site";
import { DictionaryTab } from "@/widgets/dictionary";
import { SectionTabs } from "@/widgets/section-tabs";
import {
  blockerConfig,
  designConfig,
  inputConfig,
  mobConfig,
  stageConfig,
  stateConfig,
  taskConfig,
} from "./configs";
import {
  commentConfig,
  documentConfig,
  materialUseConfig,
  projectEventConfig,
  ptoConfig,
  remarkConfig,
  systemProgressConfig,
} from "./records";
import { siteWorkTabs } from "./tabs";

export const SiteWorkPage = () => (
  <SectionTabs base="/site-work" tabs={siteWorkTabs} noAccess="Нет доступа к работам на объекте" />
);

export const TasksTab = () => <DictionaryTab config={taskConfig} queries={taskQueries} />;
export const BlockersTab = () => <DictionaryTab config={blockerConfig} queries={blockerQueries} />;
export const StateTab = () => <DictionaryTab config={stateConfig} queries={projectStateQueries} />;
export const StagesTab = () => <DictionaryTab config={stageConfig} queries={stageQueries} />;
export const InputsTab = () => <DictionaryTab config={inputConfig} queries={inputItemQueries} />;
export const MobilizationTab = () => <DictionaryTab config={mobConfig} queries={mobItemQueries} />;
export const DesignTab = () => <DictionaryTab config={designConfig} queries={designQueries} />;
export const RemarksTab = () => <DictionaryTab config={remarkConfig} queries={remarkQueries} />;
export const DocumentsTab = () => (
  <DictionaryTab config={documentConfig} queries={documentQueries} />
);
export const PtoTab = () => <DictionaryTab config={ptoConfig} queries={ptoQueries} />;
export const SystemsTab = () => (
  <DictionaryTab config={systemProgressConfig} queries={systemProgressQueries} />
);
export const MaterialsTab = () => (
  <DictionaryTab config={materialUseConfig} queries={materialUseQueries} />
);
export const CommentsTab = () => <DictionaryTab config={commentConfig} queries={commentQueries} />;
export const ProjectEventsTab = () => (
  <DictionaryTab config={projectEventConfig} queries={eventQueries} />
);
