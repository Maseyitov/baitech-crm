import { useObjectSystemOptions } from "@/entities/project";

/** Название системы из паспорта; без доступа к паспорту — номер. */
export function SystemName({ id }: { id: number }) {
  const options = useObjectSystemOptions();
  const found = options?.find((o) => o.code === String(id));
  return <>{found ? found.label : `Система №${id}`}</>;
}
