import { useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { ImageOff } from "lucide-react";
import { fetchFile } from "@/shared/api";
import { cn } from "@/shared/lib/cn";

/** Картинка с защищённого адреса: грузится с заголовком Authorization. */
export function AuthImage({
  src,
  alt,
  className,
}: {
  src: string | null | undefined;
  alt: string;
  className?: string;
}) {
  const { data, isError } = useQuery({
    queryKey: ["file", src],
    queryFn: () => fetchFile(src!, { inline: true }).then((f) => f.blob),
    enabled: !!src,
    staleTime: Infinity,
  });
  const url = useMemo(() => (data ? URL.createObjectURL(data) : null), [data]);
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url]);

  if (!src || isError)
    return (
      <div className={cn("grid place-items-center bg-surface2 text-muted", className)}>
        <ImageOff size={22} aria-label={src ? "Не удалось загрузить фото" : "Нет фото"} />
      </div>
    );
  if (!url) return <div className={cn("animate-pulse bg-surface2", className)} />;
  return <img src={url} alt={alt} className={cn("object-cover", className)} />;
}
