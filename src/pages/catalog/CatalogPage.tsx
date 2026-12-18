import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Box } from "lucide-react";
import { toast } from "sonner";
import { productQueries, type Product } from "@/entities/product";
import { usePermission } from "@/entities/session";
import { getErrorMessage } from "@/shared/api";
import {
  Alert,
  AuthImage,
  Button,
  Card,
  ConfirmDialog,
  Empty,
  Hint,
  Input,
  Money,
  Pagination,
} from "@/shared/ui";

const PAGE = 20;

/** Каталог как у бэкенда: карточки с фото, артикулом и ценой, поиск, импорт из Excel. */
export function CatalogPage() {
  const can = usePermission("products.view");
  const canManage = usePermission("products.manage");
  const canDelete = usePermission("products.delete");
  const showPrice = usePermission("finance.view");
  const navigate = useNavigate();
  const [sp, setSp] = useSearchParams();
  const q = sp.get("q") ?? "";
  const page = Number(sp.get("page") ?? 1) || 1;
  const [draft, setDraft] = useState(q);
  const list = productQueries.useList(
    { page, page_size: PAGE, ordering: "name", ...(q && { search: q }) },
    { enabled: can },
  );
  const remove = productQueries.useRemove();
  const [del, setDel] = useState<Product | null>(null);
  const items = list.data?.results ?? [];

  if (!can)
    return (
      <Card>
        <Empty title="Нет доступа к каталогу">Попросите руководителя выдать нужные права.</Empty>
      </Card>
    );

  const go = (next: { q?: string; page?: number }) => {
    const p = new URLSearchParams();
    const nq = next.q ?? q;
    if (nq) p.set("q", nq);
    if (next.page && next.page > 1) p.set("page", String(next.page));
    setSp(p);
  };
  const actions = canManage && (
    <>
      <Button size="sm" onClick={() => navigate("/catalog/import")}>
        Импорт из Excel
      </Button>
      <Button size="sm" variant="primary" onClick={() => navigate("/catalog/new")}>
        + Новый товар
      </Button>
    </>
  );

  return (
    <div className="space-y-4">
      <Hint
        id="products"
        what="Каталог оборудования и материалов: название, артикул, фото и цена."
        todo="Из этого каталога выбирают товары в разделе «Снабжение». Много товаров? Нажмите «Импорт из Excel» и загрузите список файлом."
      />
      <Card className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="min-w-[120px] flex-1 font-head text-[22px] font-bold">Товары</h2>
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            go({ q: draft.trim(), page: 1 });
          }}
        >
          <Input
            type="search"
            aria-label="Поиск"
            placeholder="Поиск по названию или артикулу"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <Button type="submit" variant="primary">
            Найти
          </Button>
          {q && (
            <Button
              type="button"
              onClick={() => {
                setDraft("");
                go({ q: "", page: 1 });
              }}
            >
              Сбросить
            </Button>
          )}
        </form>
      </Card>

      {list.error && <Alert>{getErrorMessage(list.error)}</Alert>}
      {list.isLoading ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-3">
          {Array.from({ length: 10 }, (_, i) => (
            <div key={i} className="h-[300px] animate-pulse rounded-card bg-surface" />
          ))}
        </div>
      ) : items.length ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-3 max-sm:grid-cols-2 max-sm:gap-2">
          {items.map((p) => (
            <div
              key={p.id}
              className="pop-in flex flex-col overflow-hidden rounded-card border border-line bg-surface shadow-card transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-green"
            >
              <Link to={`/catalog/${p.id}`} className="block" aria-label={p.name}>
                {p.photo ? (
                  <AuthImage src={p.photo} alt={p.name} className="aspect-[4/3] w-full" />
                ) : (
                  <div className="grid aspect-[4/3] w-full place-items-center bg-surface2 text-muted">
                    <Box size={22} />
                  </div>
                )}
              </Link>
              <div className="flex flex-1 flex-col gap-1 p-3">
                <Link
                  to={`/catalog/${p.id}`}
                  className="font-semibold break-words hover:text-green"
                >
                  {p.name}
                </Link>
                <span className="text-[13px] text-muted">Арт. {p.sku || "—"}</span>
                {showPrice && (
                  <span className="font-semibold text-green">
                    {p.price != null && p.price !== "" ? (
                      <Money value={p.price} currency={p.currency} />
                    ) : (
                      <span className="font-normal text-muted">цена не задана</span>
                    )}
                  </span>
                )}
                {(canManage || canDelete) && (
                  <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
                    {canManage && (
                      <Button size="sm" onClick={() => navigate(`/catalog/${p.id}/edit`)}>
                        Изменить
                      </Button>
                    )}
                    {canDelete && (
                      <Button size="sm" variant="dangerSolid" onClick={() => setDel(p)}>
                        Удалить
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Card>
          {q ? (
            <p className="text-muted">По запросу «{q}» ничего не найдено.</p>
          ) : (
            <Empty title="Товаров пока нет">
              Добавьте товар вручную или загрузите сразу весь список из файла Excel.
              {actions && <div className="mt-3 flex justify-center gap-2">{actions}</div>}
            </Empty>
          )}
        </Card>
      )}
      <Pagination
        count={list.data?.count ?? 0}
        page={page}
        pageSize={PAGE}
        onPage={(n) => go({ page: n })}
      />
      <ConfirmDialog
        open={!!del}
        onOpenChange={(o) => !o && setDel(null)}
        title="Удалить товар?"
        confirmLabel="Удалить"
        danger
        pending={remove.isPending}
        onConfirm={() =>
          del &&
          remove.mutate(del.id, {
            onSuccess: () => {
              toast.success("Товар удалён");
              setDel(null);
            },
            onError: (e) => toast.error(getErrorMessage(e)),
          })
        }
      >
        «{del?.name}» будет удалён из каталога.
      </ConfirmDialog>
    </div>
  );
}
