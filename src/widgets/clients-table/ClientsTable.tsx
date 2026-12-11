import { createColumnHelper, tableFeatures, useTable } from "@tanstack/react-table";
import dayjs from "dayjs";
import { ClientStatusBadge, type Client } from "@/entities/client";

const features = tableFeatures({});
const col = createColumnHelper<typeof features, Client>();

const columns = col.columns([
  col.accessor("name", { header: "Имя" }),
  col.accessor("company", {
    header: "Компания",
    cell: (c) => c.getValue() ?? "—",
  }),
  col.accessor("email", { header: "Email" }),
  col.accessor("phone", { header: "Телефон" }),
  col.accessor("status", {
    header: "Статус",
    cell: (c) => <ClientStatusBadge status={c.getValue()} />,
  }),
  col.accessor("createdAt", {
    header: "Создан",
    cell: (c) => dayjs(c.getValue()).format("DD.MM.YYYY"),
  }),
]);

export function ClientsTable({ data }: { data: Client[] }) {
  const table = useTable({ features, columns, data });

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 text-slate-500">
          {table.getHeaderGroups().map((hg) => (
            <tr key={hg.id}>
              {hg.headers.map((h) => (
                <th key={h.id} className="px-4 py-3 font-medium">
                  <table.FlexRender header={h} />
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody className="divide-y divide-slate-100">
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id} className="hover:bg-slate-50">
              {row.getAllCells().map((cell) => (
                <td key={cell.id} className="px-4 py-3">
                  <table.FlexRender cell={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
