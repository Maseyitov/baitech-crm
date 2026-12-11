import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./Button";

export function Pagination({
  count,
  page,
  pageSize,
  onPage,
}: {
  count: number;
  page: number;
  pageSize: number;
  onPage: (p: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(count / pageSize));
  if (count === 0) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(count, page * pageSize);
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
      <span>
        {from}–{to} из {count}
      </span>
      {pages > 1 && (
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            onClick={() => onPage(page - 1)}
            disabled={page <= 1}
            aria-label="Предыдущая страница"
          >
            <ChevronLeft size={16} />
          </Button>
          <span className="px-1.5 tabular-nums">
            {page} / {pages}
          </span>
          <Button
            size="sm"
            onClick={() => onPage(page + 1)}
            disabled={page >= pages}
            aria-label="Следующая страница"
          >
            <ChevronRight size={16} />
          </Button>
        </div>
      )}
    </div>
  );
}
