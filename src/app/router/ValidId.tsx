import type { ReactNode } from "react";
import { Link, useParams } from "react-router";
import { Button, Card, Empty } from "@/shared/ui";

/**
 * Адрес вида /раздел/:id с не-числом вместо номера (/employees/abc) — сразу «нет такой записи»,
 * а не бесконечная загрузка или пустая форма создания.
 */
export function ValidId({ children }: { children: ReactNode }) {
  const { id = "" } = useParams();
  if (/^[1-9]\d{0,15}$/.test(id)) return children;
  return (
    <Card className="page-in">
      <Empty title="Такой записи нет">Проверьте адрес или вернитесь на главную.</Empty>
      <div className="mt-3 flex justify-center">
        <Link to="/dashboard">
          <Button variant="primary">На главную</Button>
        </Link>
      </div>
    </Card>
  );
}
