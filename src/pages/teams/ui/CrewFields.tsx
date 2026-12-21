import { useEmployeeDirectory } from "@/entities/employee";
import { Field, Input, Select } from "@/shared/ui";
import type { CrewDraft } from "./lib";

/** Поля команды как TeamForm у бэкенда. */
export function CrewFields({
  value,
  onChange,
}: {
  value: CrewDraft;
  onChange: (v: CrewDraft) => void;
}) {
  const { list } = useEmployeeDirectory();
  return (
    <>
      <Field label="Название команды">
        <Input
          required
          maxLength={255}
          value={value.name}
          onChange={(e) => onChange({ ...value, name: e.target.value })}
        />
      </Field>
      <Field label="Чем занимается">
        <Input
          maxLength={255}
          value={value.specialty}
          onChange={(e) => onChange({ ...value, specialty: e.target.value })}
        />
      </Field>
      <Field label="Ответственный за команду">
        <Select value={value.chief} onChange={(e) => onChange({ ...value, chief: e.target.value })}>
          <option value="">---------</option>
          {list
            .filter((u) => u.is_active || String(u.id) === value.chief)
            .map((u) => (
              <option key={u.id} value={u.id}>
                {u.full_name}
              </option>
            ))}
        </Select>
      </Field>
    </>
  );
}
