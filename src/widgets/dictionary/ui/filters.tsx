import { useProjectOptions } from "@/entities/project";
import { Input, Select } from "@/shared/ui";
import type { ListFilter } from "../model/types";

export function FilterSelect({
  filter,
  value,
  onChange,
}: {
  filter: ListFilter;
  value: string;
  onChange: (value: string) => void;
}) {
  const loaded = filter.useOptions?.();
  const options = filter.useOptions ? loaded : filter.options;
  if (!options) return null;
  return (
    <Select
      className="w-auto max-w-60"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={filter.all}
    >
      <option value="">{filter.all}</option>
      {value && !options.some((o) => o.code === value) && <option value={value}>№{value}</option>}
      {options.map((o) => (
        <option key={o.code} value={o.code}>
          {o.label}
        </option>
      ))}
    </Select>
  );
}

/** Фильтр по объекту: список доступных объектов, без права на список — номер. */
export function ProjectFilter({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const options = useProjectOptions();
  if (options)
    return (
      <FilterSelect
        filter={{ name: "project", all: "Все объекты", options }}
        value={value}
        onChange={onChange}
      />
    );
  return (
    <Input
      className="w-32"
      inputMode="numeric"
      placeholder="Объект №"
      aria-label="Номер объекта"
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))}
    />
  );
}
