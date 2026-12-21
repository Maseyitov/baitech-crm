import { z } from "zod";

export const profileSchema = z.object({
  full_name: z.string().trim().min(1, "Обязательное поле"),
  phone: z.string().trim(),
});

export type ProfileValues = z.infer<typeof profileSchema>;
