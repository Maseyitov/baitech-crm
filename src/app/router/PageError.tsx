import { isRouteErrorResponse, useNavigate, useRouteError } from "react-router";
import { Button, Card, Empty } from "@/shared/ui";

/** Ошибка внутри страницы: меню остаётся, вместо пустого экрана — понятное сообщение. */
export function PageError() {
  const error = useRouteError();
  const navigate = useNavigate();
  const text = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : "";
  return (
    <Card className="page-in">
      <Empty title="Страница не открылась">
        Что-то пошло не так при показе этой страницы. Обновите страницу или вернитесь назад.
        {text && <div className="mt-2 font-mono text-[12px] text-muted">{text}</div>}
      </Empty>
      <div className="mt-3 flex justify-center gap-2">
        <Button onClick={() => navigate(-1)}>Назад</Button>
        <Button variant="primary" onClick={() => window.location.reload()}>
          Обновить
        </Button>
      </div>
    </Card>
  );
}
