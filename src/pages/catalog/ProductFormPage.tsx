import { useState } from "react";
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
  Field,
  FilePick,
  formPayload,
  FormCard,
  type FormSpec,
} from "@/shared/ui";

const MAX_PHOTO_MB = 10;

/** Поля товара в порядке формы бэкенда; цены — по правам. */
function useFields(): FormSpec[] {
  const price = usePermission("finance.view");
  const buy = usePermission("fin.prices");
  return [
    { name: "name", label: "Название", required: true },
    { name: "sku", label: "Артикул" },
    { name: "code", label: "Код" },
    { name: "manufacturer", label: "Производитель" },
    { name: "model_name", label: "Модель" },
    { name: "specs", label: "Характеристики", type: "textarea" },
    { name: "unit", label: "Единица измерения", required: true, initial: "шт" },
    { name: "pack_qty", label: "В упаковке", type: "number" },
    { name: "pack_unit", label: "Единица упаковки" },
    { name: "pack_basis", label: "Основание коэффициента упаковки" },
    { name: "suppliers", label: "Поставщики" },
    { name: "serial_tracking", label: "Серийный учёт", type: "checkbox" },
    {
      name: "currency",
      label: "Валюта",
      type: "select",
      options: currencies,
      empty: null,
      initial: "KGS",
    },
    ...(price ? [{ name: "price", label: "Цена", type: "money" } as FormSpec] : []),
    ...(buy
      ? ([
          { name: "buy_price", label: "Закупочная цена", type: "money" },
          { name: "book_price", label: "Учётная цена", type: "money" },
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
  if (id && item.isLoading) return <Card className="mx-auto h-60 max-w-xl animate-pulse" />;
  const fields = withValues(base, item.data);
  const back = () => navigate(id ? `/catalog/${id}` : "/catalog");

  return (
    <div className="pop-in mx-auto max-w-xl">
      <FormCard
        key={item.data?.id ?? "new"}
        title={id ? "Изменить товар" : "Новый товар"}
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
        {item.data?.photo && (
          <AuthImage src={item.data.photo} alt="Текущее фото" className="h-32 w-44 rounded-ctl" />
        )}
        <Field label="Фото:">
          <FilePick file={photo} onFile={setPhoto} accept="image/*" />
        </Field>
      </FormCard>
    </div>
  );
}
