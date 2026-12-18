import { z } from "zod";

export const passwordSchema = z
  .object({
    old_password: z.string().min(1, "Введите текущий пароль"),
    // Правила как у бэкенда (Django): от 10 символов и не только цифры.
    new_password: z
      .string()
      .min(10, "Минимум 10 символов")
      .refine((v) => !/^\d+$/.test(v), "Пароль не может состоять только из цифр"),
    confirm: z.string(),
  })
  .refine((v) => v.new_password === v.confirm, {
    path: ["confirm"],
    message: "Пароли не совпадают",
  });

export type PasswordValues = z.infer<typeof passwordSchema>;
