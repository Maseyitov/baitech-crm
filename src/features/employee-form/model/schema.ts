import { z } from "zod";

const base = {
  full_name: z.string().trim().min(1, "Укажите ФИО"),
  phone: z.string().trim(),
  role: z.enum(["founder", "accountant", "employee"], { message: "Выберите роль" }),
  employee_type: z.string(),
  job_roles: z.array(z.string()),
  extra_perms: z.array(z.string()),
  can_manage_teams: z.boolean(),
};

export const editSchema = z.object(base);

export const createSchema = z.object({
  ...base,
  email: z.string().trim().min(1, "Укажите email").pipe(z.email("Проверьте email")),
  password: z
    .string()
    .min(8, "Минимум 8 символов. Нажмите «Сгенерировать», чтобы получить надёжный пароль."),
});

export type EditValues = z.infer<typeof editSchema>;
export type CreateValues = z.infer<typeof createSchema>;
export type EmployeeFormValues = EditValues & Partial<Pick<CreateValues, "email" | "password">>;
