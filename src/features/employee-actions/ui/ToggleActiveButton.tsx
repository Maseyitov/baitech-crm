import { useState } from "react";
import { UserCheck, UserX } from "lucide-react";
import { toast } from "sonner";
import { useToggleEmployeeActive, type Employee } from "@/entities/employee";
import { useMe } from "@/entities/session";
import { getErrorMessage } from "@/shared/api";
import { Button, ConfirmDialog } from "@/shared/ui";

export function ToggleActiveButton({ employee }: { employee: Employee }) {
  const { data: me } = useMe();
  const [open, setOpen] = useState(false);
  const toggle = useToggleEmployeeActive();
  const isSelf = me?.id === employee.id;
  const deactivate = employee.is_active;

  return (
    <>
      <Button
        variant={deactivate ? "danger" : "secondary"}
        onClick={() => setOpen(true)}
        disabled={isSelf}
        title={isSelf ? "Себя отключить нельзя" : undefined}
      >
        {deactivate ? <UserX size={16} /> : <UserCheck size={16} />}
        {deactivate ? "Отключить" : "Включить"}
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={deactivate ? "Отключить сотрудника?" : "Включить сотрудника?"}
        confirmLabel={deactivate ? "Отключить" : "Включить"}
        danger={deactivate}
        pending={toggle.isPending}
        onConfirm={() =>
          toggle.mutate(employee.id, {
            onSuccess: (e) => {
              toast.success(
                e.is_active ? `${e.full_name} снова может входить` : `${e.full_name} отключён`,
              );
              setOpen(false);
            },
            onError: (err) => toast.error(getErrorMessage(err)),
          })
        }
      >
        {deactivate ? (
          <>
            <b>{employee.full_name}</b> больше не сможет войти. Учётная запись и вся история
            сохранятся — включить обратно можно в любой момент.
          </>
        ) : (
          <>
            <b>{employee.full_name}</b> снова сможет входить со своим паролем.
          </>
        )}
      </ConfirmDialog>
    </>
  );
}
