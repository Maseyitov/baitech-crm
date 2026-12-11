import { usePermission } from "@/entities/session";
import { useUploadProjectFile, type Project } from "@/entities/project";
import { FileSlot } from "@/shared/ui";

/**
 * Файлы КП и договора. Поле приходит, только если раздел kp / contract открыт пользователю;
 * если ни одного раздела нет — блок не показываем.
 */
export function ProjectFiles({ project }: { project: Project }) {
  const canEdit = usePermission("projects.edit");
  const upload = useUploadProjectFile("projects");
  const slots = (
    [
      ["kp_file", "КП"],
      ["contract_file", "Договор"],
    ] as const
  ).filter(([field]) => field in project);
  if (slots.length === 0) return null;
  return (
    <div className="space-y-2">
      {slots.map(([field, label]) => (
        <FileSlot
          key={field}
          label={label}
          url={project[field]}
          onUpload={
            canEdit ? (file) => upload.mutateAsync({ id: project.id, field, file }) : undefined
          }
        />
      ))}
    </div>
  );
}
