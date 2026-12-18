import { useNavigate, useParams } from "react-router";
import { Trash2, Upload } from "lucide-react";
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
  HeadCard,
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

  const info = (items: [string, React.ReactNode][]) =>
    items.filter(([, v]) => v !== "" && v != null && v !== false);
  const main = info([
    ["Производитель", p.manufacturer],
    ["Модель", p.model_name],
    ["Код", p.code],
    ["Единица", p.unit],
    ["Серийный учёт", p.serial_tracking ? "Да, по серийным номерам" : "Нет"],
  ]);
  const pack = info([
    ["В упаковке", p.pack_qty && formatQty(p.pack_qty, p.unit)],
    ["Единица упаковки", p.pack_unit],
    ["Основание коэффициента", p.pack_basis],
    ["Поставщики", p.suppliers],
  ]);

  return (
    <div className="pop-in space-y-4">
      <HeadCard
        title={p.name}
        subtitle={[p.sku && `Арт. ${p.sku}`, p.code && `Код ${p.code}`].filter(Boolean).join(" · ")}
        actions={
          <>
            <Button size="sm" onClick={() => navigate("/catalog")}>
              ← К товарам
            </Button>
            {canManage && (
              <Button size="sm" variant="primary" onClick={() => navigate(`/catalog/${p.id}/edit`)}>
                Изменить
              </Button>
            )}
          </>
        }
      />
      <div className="grid gap-4 md:grid-cols-[300px_1fr]">
        <Card className="space-y-3">
          <AuthImage
            src={p.photo}
            alt={p.name}
            className="aspect-[4/3] w-full rounded-ctl border border-line"
          />
          {canManage && (
            <div className="flex flex-wrap gap-2">
              <UploadButton accept="image/*" onFile={setPhoto} disabled={upload.isPending}>
                <Upload size={15} /> {p.photo ? "Заменить фото" : "Загрузить фото"}
              </UploadButton>
              {p.photo && (
                <Button
                  size="sm"
                  variant="danger"
                  disabled={upload.isPending}
                  onClick={() => setPhoto(null)}
                  aria-label="Удалить фото"
                >
                  <Trash2 size={15} />
                </Button>
              )}
            </div>
          )}
        </Card>
        <div className="space-y-4">
          <Card>
            <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
              {p.price !== undefined && (
                <div>
                  <div className="text-[12.5px] text-muted">Цена</div>
                  <div className="font-head text-[26px] font-bold text-green">
                    {p.price != null && p.price !== "" ? (
                      <Money value={p.price} currency={p.currency} />
                    ) : (
                      <span className="text-[16px] font-normal text-muted">не задана</span>
                    )}
                  </div>
                </div>
              )}
              {p.buy_price !== undefined && (
                <div>
                  <div className="text-[12.5px] text-muted">Закупочная</div>
                  <div className="text-[17px] font-semibold">
                    {p.buy_price ? <Money value={p.buy_price} currency={p.currency} /> : "—"}
                  </div>
                </div>
              )}
              {p.book_price !== undefined && (
                <div>
                  <div className="text-[12.5px] text-muted">Учётная</div>
                  <div className="text-[17px] font-semibold">
                    {p.book_price ? <Money value={p.book_price} currency={p.currency} /> : "—"}
                  </div>
                </div>
              )}
              <div className="ml-auto flex flex-wrap gap-1.5">
                <Badge>{p.unit}</Badge>
                {p.serial_tracking && <Badge tone="info">Серийный учёт</Badge>}
              </div>
            </div>
          </Card>
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <h3 className="mb-2 font-head text-[16px] font-bold">Сведения</h3>
              <InfoList items={main} />
            </Card>
            <Card>
              <h3 className="mb-2 font-head text-[16px] font-bold">Упаковка и поставщики</h3>
              {pack.length ? <InfoList items={pack} /> : <p className="text-muted">Не заполнено</p>}
            </Card>
          </div>
          {p.specs && (
            <Card>
              <h3 className="mb-2 font-head text-[16px] font-bold">Характеристики</h3>
              <p className="leading-relaxed whitespace-pre-line">{p.specs}</p>
            </Card>
          )}
          <p className="text-[12.5px] text-muted">
            {p.created_by && (
              <>
                Добавил <UserName id={p.created_by} /> ·{" "}
              </>
            )}
            {p.updated_at && (
              <>
                изменён <DateText value={p.updated_at} time />
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
