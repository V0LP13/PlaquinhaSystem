"use client";

import { useFormStatus } from "react-dom";
import { Button, type ButtonProps } from "@/components/button";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function SubmitButton({
  children,
  pendingText = "Salvando...",
  className,
  type = "submit",
  ...props
}: ButtonProps & { pendingText?: string }) {
  const { pending } = useFormStatus();
  return (
    <Button {...props} type={type} disabled={pending || props.disabled} className={cn(className)}>
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      <span>{pending ? pendingText : children}</span>
    </Button>
  );
}
