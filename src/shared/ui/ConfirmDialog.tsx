import type { ReactNode } from "react";
import { LoaderCircle } from "lucide-react";
import { Button } from "./Button";
import { Modal } from "./Modal";

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  danger?: boolean;
  pending?: boolean;
  onConfirm: () => void;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  children,
  confirmLabel,
  danger,
  pending,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      size="sm"
      footer={
        <>
          <Button onClick={() => onOpenChange(false)}>Отмена</Button>
          <Button
            variant={danger ? "dangerSolid" : "primary"}
            onClick={onConfirm}
            disabled={pending}
          >
            {pending && <LoaderCircle size={16} className="animate-spin" />}
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="text-[15px]">{children}</div>
    </Modal>
  );
}
