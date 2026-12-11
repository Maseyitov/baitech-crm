import { Link } from "react-router";

/** Пока нет раздела «Объекты», показываем номер объекта ссылкой на его карточку. */
export function ProjectLink({ id }: { id: number | null | undefined }) {
  if (!id) return <span className="text-muted">—</span>;
  return (
    <Link
      to={`/projects/${id}`}
      onClick={(e) => e.stopPropagation()}
      className="whitespace-nowrap text-navy hover:text-green"
    >
      Объект №{id}
    </Link>
  );
}
