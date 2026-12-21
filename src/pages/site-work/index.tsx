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
import { DictionaryTab, type Scope } from "@/widgets/dictionary";
import { SectionTabs } from "@/widgets/section-tabs";
import {
  blockerConfig,
  commentConfig,
  designConfig,
  documentConfig,
  inputConfig,
  materialUseConfig,
  mobConfig,
  projectEventConfig,
  ptoConfig,
  remarkConfig,
  stageConfig,
  stateConfig,
  systemProgressConfig,
  taskConfig,
} from "@/widgets/site-work";
import { siteWorkTabs } from "./tabs";

export const SiteWorkPage = () => (
  <SectionTabs base="/site-work" tabs={siteWorkTabs} noAccess="Нет доступа к работам на объекте" />
);

export const TasksTab = ({ fixed }: Scope) => (
  <DictionaryTab config={taskConfig} queries={taskQueries} fixed={fixed} />
);
export const BlockersTab = ({ fixed }: Scope) => (
  <DictionaryTab config={blockerConfig} queries={blockerQueries} fixed={fixed} />
);
export const StateTab = ({ fixed }: Scope) => (
  <DictionaryTab config={stateConfig} queries={projectStateQueries} fixed={fixed} />
);
export const StagesTab = ({ fixed }: Scope) => (
  <DictionaryTab config={stageConfig} queries={stageQueries} fixed={fixed} />
);
export const InputsTab = ({ fixed }: Scope) => (
  <DictionaryTab config={inputConfig} queries={inputItemQueries} fixed={fixed} />
);
export const MobilizationTab = ({ fixed }: Scope) => (
  <DictionaryTab config={mobConfig} queries={mobItemQueries} fixed={fixed} />
);
export const DesignTab = ({ fixed }: Scope) => (
  <DictionaryTab config={designConfig} queries={designQueries} fixed={fixed} />
);
export const RemarksTab = ({ fixed }: Scope) => (
  <DictionaryTab config={remarkConfig} queries={remarkQueries} fixed={fixed} />
);
export const DocumentsTab = ({ fixed }: Scope) => (
  <DictionaryTab config={documentConfig} queries={documentQueries} fixed={fixed} />
);
export const PtoTab = ({ fixed }: Scope) => (
  <DictionaryTab config={ptoConfig} queries={ptoQueries} fixed={fixed} />
);
export const SystemsTab = ({ fixed }: Scope) => (
  <DictionaryTab config={systemProgressConfig} queries={systemProgressQueries} fixed={fixed} />
);
export const MaterialsTab = ({ fixed }: Scope) => (
  <DictionaryTab config={materialUseConfig} queries={materialUseQueries} fixed={fixed} />
);
export const CommentsTab = ({ fixed }: Scope) => (
  <DictionaryTab config={commentConfig} queries={commentQueries} fixed={fixed} />
);
export const ProjectEventsTab = ({ fixed }: Scope) => (
  <DictionaryTab config={projectEventConfig} queries={eventQueries} fixed={fixed} />
);
