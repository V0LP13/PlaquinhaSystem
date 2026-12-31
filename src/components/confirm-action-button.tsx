"use client";

import { useTransition } from "react";
import { Button, type ButtonProps } from "@/components/button";
import { Loader2 } from "lucide-react";

export function ConfirmActionButton({
  onAction,
  confirmMessage,
  pendingText = "Aguarde...",
  children,
  ...props
}: Omit<ButtonProps, "onClick"> & {
  onAction: () => Promise<void> | void;
  confirmMessage: string;
  pendingText?: string;
}) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      {...props}
      disabled={pending || props.disabled}
      onClick={() => {
        if (!confirm(confirmMessage)) return;
        startTransition(async () => {
          await onAction();
        });
      }}
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      {pending ? pendingText : children}
    </Button>
  );
}
