import { useEmployeeDirectory } from "../model/names";

/** ФИО сотрудника по id; без доступа к списку сотрудников — «#id». */
export function UserName({ id }: { id: number | null | undefined }) {
  const { nameOf } = useEmployeeDirectory();
  if (!id) return <span className="text-muted">—</span>;
  return <>{nameOf(id) || `#${id}`}</>;
}
