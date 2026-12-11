import { Link } from "react-router";

export function NotFoundPage() {
  return (
    <div className="grid min-h-screen place-items-center text-center">
      <div>
        <h1 className="text-2xl font-semibold">Страница не найдена</h1>
        <Link to="/" className="mt-3 inline-block text-sm text-primary hover:underline">
          Вернуться на главную
        </Link>
      </div>
    </div>
  );
}
