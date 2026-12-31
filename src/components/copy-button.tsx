"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export function CopyButton({
  value,
  label = "Copiar",
  copiedLabel = "Copiado!",
  className,
  size = "sm",
  variant = "outline",
}: {
  value: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
  size?: "sm" | "md" | "lg" | "icon";
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
}) {
  const [copied, setCopied] = useState(false);

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success("Copiado para a área de transferência");
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // fallback
      const ta = document.createElement("textarea");
      ta.value = value;
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      toast.success("Copiado para a área de transferência");
      window.setTimeout(() => setCopied(false), 1600);
    }
  }

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      onClick={onCopy}
      className={cn("gap-1.5", className)}
      title={copied ? copiedLabel : label}
      aria-label={copied ? copiedLabel : label}
    >
      {copied ? <Check className="h-4 w-4 text-[#36C98F]" /> : <Copy className="h-4 w-4" />}
      <span className={size === "icon" ? "sr-only" : ""}>{copied ? copiedLabel : label}</span>
    </Button>
  );
}
