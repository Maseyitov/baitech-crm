import { Link } from "react-router";

export function NotFoundPage() {
  return (
    <div className="grid min-h-screen place-items-center px-4 text-center">
      <div>
        <h1 className="text-2xl text-navy">Страница не найдена</h1>
        <p className="mt-1.5 text-muted">Проверьте адрес или вернитесь на главную.</p>
        <Link to="/" className="mt-4 inline-block font-medium text-green hover:underline">
          На главную
        </Link>
      </div>
    </div>
  );
}
