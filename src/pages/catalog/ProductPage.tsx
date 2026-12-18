import { Link, useNavigate, useParams } from "react-router";
import { ArrowLeft, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { UserName } from "@/entities/employee";
import { productQueries, useUploadProductPhoto } from "@/entities/product";
import { usePermission } from "@/entities/session";
import { getErrorMessage, statusOf } from "@/shared/api";
import {
  Alert,
  AuthImage,
  Badge,
  Button,
  Card,
  DateText,
  Empty,
  InfoList,
  Money,
  UploadButton,
} from "@/shared/ui";
import { formatQty } from "@/shared/lib/qty";

const MAX_PHOTO_MB = 10;

export function ProductPage() {
  const id = Number(useParams().id);
  const { data: p, isLoading, error } = productQueries.useItem(id);
  const canManage = usePermission("products.manage");
  const upload = useUploadProductPhoto();
  const navigate = useNavigate();

  if (isLoading) return <Card className="h-40 animate-pulse" />;
  if (error || !p)
    return (
      <Card>
        {statusOf(error) === 404 ? (
          <Empty title="Товар не найден" />
        ) : (
          <Alert>{getErrorMessage(error)}</Alert>
        )}
      </Card>
    );

  const setPhoto = (file: File | null) => {
    if (file && file.size > MAX_PHOTO_MB * 1024 * 1024)
      return toast.error(`Файл больше ${MAX_PHOTO_MB} МБ`);
    upload.mutate(
      { id: p.id, file },
      {
        onSuccess: () => toast.success(file ? "Фото обновлено" : "Фото удалено"),
        onError: (e) => toast.error(getErrorMessage(e)),
      },
    );
  };

  return (
    <div className="space-y-4">
      <Link
        to="/catalog"
        className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-navy"
      >
        <ArrowLeft size={16} /> Каталог
      </Link>
      <Card className="grid gap-5 md:grid-cols-[240px_1fr]">
        <div className="space-y-2">
          <AuthImage
            src={p.photo}
            alt={p.name}
            className="aspect-square w-full rounded-card border border-line"
          />
          {canManage && (
            <div className="flex gap-2">
              <UploadButton accept="image/*" onFile={setPhoto} disabled={upload.isPending}>
                <Upload size={15} /> {p.photo ? "Заменить" : "Загрузить фото"}
              </UploadButton>
              {p.photo && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-bad"
                  disabled={upload.isPending}
                  onClick={() => setPhoto(null)}
                  aria-label="Удалить фото"
                >
                  <Trash2 size={15} />
                </Button>
              )}
            </div>
          )}
        </div>
        <div>
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-head text-xl font-bold text-navy">{p.name}</h2>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-[13px] text-muted">
                {p.sku && <Badge>{p.sku}</Badge>}
                {p.serial_tracking && <Badge tone="info">Серийный учёт</Badge>}
              </div>
            </div>
            {canManage && (
              <Button size="sm" onClick={() => navigate(`/catalog/${p.id}/edit`)}>
                Изменить
              </Button>
            )}
          </div>
          <InfoList
            items={[
              ["Цена продажи", p.price && <Money value={p.price} currency={p.currency} />],
              [
                "Закупочная цена",
                p.buy_price && <Money value={p.buy_price} currency={p.currency} />,
              ],
              [
                "Книжная цена",
                p.book_price && <Money value={p.book_price} currency={p.currency} />,
              ],
              ["Ед. изм.", p.unit],
              ["Производитель", p.manufacturer],
              ["Модель", p.model_name],
              ["Код", p.code],
              ["Упаковка", p.pack_qty && formatQty(p.pack_qty, p.pack_unit)],
              ["Основание коэффициента упаковки", p.pack_basis],
              ["Характеристики", p.specs],
              ["Поставщики", p.suppliers],
              ["Добавил", p.created_by && <UserName id={p.created_by} />],
              ["Изменён", <DateText value={p.updated_at} time />],
            ]}
          />
        </div>
      </Card>
    </div>
  );
}
