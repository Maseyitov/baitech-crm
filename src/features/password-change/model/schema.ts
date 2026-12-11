import { z } from "zod";

export const passwordSchema = z
  .object({
    old_password: z.string().min(1, "Введите текущий пароль"),
    new_password: z.string().min(8, "Минимум 8 символов. Лучше смешать буквы, цифры и знаки."),
    confirm: z.string(),
  })
  .refine((v) => v.new_password === v.confirm, {
    path: ["confirm"],
    message: "Пароли не совпадают",
  });

export type PasswordValues = z.infer<typeof passwordSchema>;
