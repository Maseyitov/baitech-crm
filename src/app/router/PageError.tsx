import { useEffect } from "react";
import { isRouteErrorResponse, useNavigate, useRouteError } from "react-router";
import { Button, Card, Empty } from "@/shared/ui";

const RELOAD_KEY = "baitech-reloaded-at";

/** Ошибка внутри страницы: меню остаётся, вместо пустого экрана — понятное сообщение. */
export function PageError() {
  const error = useRouteError();
  const navigate = useNavigate();
  // После обновления сайта старые файлы разделов удаляются: открытая вкладка их не найдёт.
  // Перезагружаем страницу (не чаще раза в минуту), чтобы браузер взял новую версию.
  const stale =
    error instanceof Error &&
    /dynamically imported module|Importing a module script/i.test(error.message);
  useEffect(() => {
    if (!stale) return;
    const last = Number(sessionStorage.getItem(RELOAD_KEY) ?? 0);
    if (Date.now() - last < 60_000) return;
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
    window.location.reload();
  }, [stale]);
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
