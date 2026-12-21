import { useEffect, useMemo, useState } from "react";
import { Box } from "lucide-react";
import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { currencies } from "@/entities/finance";
import { productQueries, useUploadProductPhoto, type Product } from "@/entities/product";
import { usePermission } from "@/entities/session";
import { getErrorMessage } from "@/shared/api";
import {
  AuthImage,
  Button,
  Card,
  Empty,
  FilePick,
  formPayload,
  FormCard,
  HeadCard,
  type FormSpec,
} from "@/shared/ui";

const MAX_PHOTO_MB = 10;

/** Поля товара в порядке формы бэкенда; цены — по правам. */
function useFields(): FormSpec[] {
  const price = usePermission("finance.view");
  const buy = usePermission("fin.prices");
  return [
    {
      name: "name",
      label: "Название",
      required: true,
      section: "Основное",
      placeholder: "IP-камера купольная 4 Мп",
    },
    { name: "sku", label: "Артикул", half: true, placeholder: "BT-0001" },
    { name: "code", label: "Код", half: true, placeholder: "Код из 1С или Excel" },
    { name: "manufacturer", label: "Производитель", half: true, placeholder: "Hikvision" },
    { name: "model_name", label: "Модель", half: true, placeholder: "DS-2CD2143G2-I" },
    { name: "specs", label: "Характеристики", type: "textarea" },
    {
      name: "unit",
      label: "Единица измерения",
      required: true,
      initial: "шт",
      half: true,
      section: "Учёт и упаковка",
    },
    { name: "pack_qty", label: "В упаковке", type: "number", half: true },
    { name: "pack_unit", label: "Единица упаковки", half: true, placeholder: "бухта, коробка" },
    { name: "pack_basis", label: "Основание коэффициента упаковки", half: true },
    { name: "suppliers", label: "Поставщики" },
    { name: "serial_tracking", label: "Серийный учёт", type: "checkbox" },
    {
      name: "currency",
      label: "Валюта",
      type: "select",
      options: currencies,
      empty: null,
      initial: "KGS",
      half: true,
      section: "Цены",
    },
    ...(price ? [{ name: "price", label: "Цена", type: "money", half: true } as FormSpec] : []),
    ...(buy
      ? ([
          { name: "buy_price", label: "Закупочная цена", type: "money", half: true },
          { name: "book_price", label: "Учётная цена", type: "money", half: true },
        ] as FormSpec[])
      : []),
  ];
}

const withValues = (fields: FormSpec[], p?: Product): FormSpec[] =>
  p
    ? fields.map((f) => {
        const v = (p as unknown as Record<string, unknown>)[f.name];
        return { ...f, initial: f.type === "checkbox" ? !!v : v == null ? "" : String(v) };
      })
    : fields;

/** «Новый товар» и «Изменить товар»: форма узкой карточкой, фото — после сохранения. */
export function ProductFormPage() {
  const id = Number(useParams().id) || undefined;
  const canManage = usePermission("products.manage");
  const navigate = useNavigate();
  const item = productQueries.useItem(id);
  const create = productQueries.useCreate();
  const update = productQueries.useUpdate();
  const upload = useUploadProductPhoto();
  const base = useFields();
  const [photo, setPhoto] = useState<File | null>(null);
  const [error, setError] = useState<unknown>(null);

  if (!canManage)
    return (
      <Card>
        <Empty title="Нет прав на изменение каталога" />
      </Card>
    );
  if (id && item.isLoading) return <Card className="mx-auto h-60 max-w-3xl animate-pulse" />;
  const fields = withValues(base, item.data);
  const back = () => navigate(id ? `/catalog/${id}` : "/catalog");

  return (
    <div className="pop-in mx-auto max-w-3xl space-y-4">
      <HeadCard
        title={id ? "Изменить товар" : "Новый товар"}
        subtitle={
          item.data?.name ?? "Заполните карточку товара — её выбирают в «Снабжении» и на складе."
        }
        actions={
          <Button size="sm" onClick={back}>
            ← {id ? "К товару" : "К товарам"}
          </Button>
        }
      />
      <FormCard
        key={item.data?.id ?? "new"}
        fields={fields}
        submit="Сохранить"
        pending={create.isPending || update.isPending || upload.isPending}
        error={error}
        errorText={getErrorMessage}
        extra={
          <Button type="button" onClick={back}>
            Отмена
          </Button>
        }
        onSubmit={async (v) => {
          if (photo && photo.size > MAX_PHOTO_MB * 1024 * 1024) {
            setError(`Фото больше ${MAX_PHOTO_MB} МБ`);
            return false;
          }
          const data = formPayload(fields, v) as Partial<Product>;
          try {
            const saved = id
              ? await update.mutateAsync({ id, data })
              : await create.mutateAsync(data);
            if (photo) await upload.mutateAsync({ id: saved.id, file: photo });
            toast.success(id ? "Товар сохранён" : "Товар добавлен");
            navigate("/catalog");
            return true;
          } catch (e) {
            setError(e);
            return false;
          }
        }}
      >
        <h4 className="mt-2 border-b border-line pb-1.5 font-head text-[14px] font-bold tracking-wide text-muted uppercase">
          Фото
        </h4>
        <div className="flex flex-wrap items-center gap-4">
          <PhotoPreview file={photo} current={item.data?.photo} />
          <div className="min-w-[220px] flex-1">
            <FilePick file={photo} onFile={setPhoto} accept="image/*" />
            <p className="mt-1.5 text-[12.5px] text-muted">JPG или PNG, до {MAX_PHOTO_MB} МБ.</p>
          </div>
        </div>
      </FormCard>
    </div>
  );
}

/** Превью: выбранный файл, иначе текущее фото, иначе заглушка. */
function PhotoPreview({ file, current }: { file: File | null; current?: string | null }) {
  const url = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url]);
  const cls = "aspect-[4/3] w-40 rounded-ctl border border-line object-cover";
  if (url) return <img src={url} alt="Новое фото" className={cls} />;
  if (current) return <AuthImage src={current} alt="Текущее фото" className={cls} />;
  return (
    <div className={`${cls} grid place-items-center bg-surface2 text-muted`}>
      <Box size={22} />
    </div>
  );
}
