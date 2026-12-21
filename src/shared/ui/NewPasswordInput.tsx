import { forwardRef, type InputHTMLAttributes } from "react";
import { Copy, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { generatePassword } from "@/shared/lib/password";
import { Button } from "./Button";
import { PasswordInput } from "./PasswordInput";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  value?: string;
  onGenerate: (password: string) => void;
};

/** Поле нового пароля с кнопками «Сгенерировать» и «Скопировать». */
export const NewPasswordInput = forwardRef<HTMLInputElement, Props>(function NewPasswordInput(
  { value, onGenerate, ...props },
  ref,
) {
  return (
    <div className="space-y-2">
      <PasswordInput ref={ref} autoComplete="new-password" {...props} />
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => onGenerate(generatePassword())}>
          <Wand2 size={15} /> Сгенерировать
        </Button>
        <Button
          size="sm"
          disabled={!value}
          onClick={() =>
            navigator.clipboard.writeText(value ?? "").then(
              () => toast.success("Пароль скопирован"),
              () => toast.error("Не удалось скопировать — выделите пароль вручную"),
            )
          }
        >
          <Copy size={15} /> Скопировать
        </Button>
      </div>
    </div>
  );
});
