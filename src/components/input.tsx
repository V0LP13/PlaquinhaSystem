import * as React from "react";
import { cn } from "@/lib/utils";

const baseControl =
  "flex w-full rounded-lg border border-[#2B2F37] bg-[#0F1115] px-3 py-2 text-[13px] text-[#FAFAFA] shadow-[inset_0_1px_0_rgba(255,255,255,0.02)] transition-all duration-200 placeholder:text-[#666B76] hover:border-[#3A3F4A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgba(244,119,0,0.28)] focus-visible:border-[#C96510] disabled:cursor-not-allowed disabled:opacity-50";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type = "text", ...props }, ref) => {
    return <input ref={ref} type={type} className={cn(baseControl, "h-10", className)} {...props} />;
  }
);
Input.displayName = "Input";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => {
    return <textarea ref={ref} className={cn(baseControl, "min-h-[96px] resize-y", className)} {...props} />;
  }
);
Textarea.displayName = "Textarea";

export const Label = React.forwardRef<HTMLLabelElement, React.LabelHTMLAttributes<HTMLLabelElement>>(
  ({ className, ...props }, ref) => (
    <label ref={ref} className={cn("text-[13px] font-medium text-[#D7DBE2]", className)} {...props} />
  )
);
Label.displayName = "Label";

export function FieldHint({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("text-[12px] leading-relaxed text-[#7E848F]", className)}>{children}</p>;
}

export function FieldError({ children, className }: { children?: React.ReactNode; className?: string }) {
  if (!children) return null;
  return <p className={cn("text-[12px] text-[#F36A6A]", className)}>{children}</p>;
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  const { className, children, ...rest } = props;
  return (
    <select
      className={cn(
        baseControl,
        "h-10 pr-9 appearance-none bg-[url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2214%22 height=%2214%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%239296A1%22 stroke-width=%222%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Cpath d=%22m6 9 6 6 6-6%22/%3E%3C/svg%3E')] bg-[length:14px_14px] bg-[right_12px_center] bg-no-repeat",
        className
      )}
      {...rest}
    >
      {children}
    </select>
  );
}
