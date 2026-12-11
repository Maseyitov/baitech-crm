import { trialPhotoQueries } from "@/entities/plan";
import { openFile } from "@/shared/api";
import { AuthImage } from "@/shared/ui";

/** Фото проверки: миниатюры, по клику — полный размер в новой вкладке. */
export function TrialPhotos({ trial }: { trial: number }) {
  const { data } = trialPhotoQueries.useList({ trial, page_size: 20 });
  const photos = data?.results ?? [];
  if (photos.length === 0) return null;
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {photos.map((p) => (
        <button
          key={p.id}
          type="button"
          className="cursor-pointer overflow-hidden rounded-ctl border border-line"
          onClick={() => void openFile(p.image)}
          title="Открыть фото"
        >
          <AuthImage src={p.image} alt="Фото проверки" className="size-20" />
        </button>
      ))}
    </div>
  );
}
