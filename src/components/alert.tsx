import { AlertCircle, CheckCircle2, Info, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type Kind = "success" | "error" | "info" | "warning";

const styles: Record<Kind, string> = {
  success: "border-[rgba(54,201,143,0.22)] bg-[rgba(54,201,143,0.08)] text-[#A8EBCF]",
  error: "border-[rgba(240,82,82,0.24)] bg-[rgba(240,82,82,0.08)] text-[#F7B4B4]",
  info: "border-[rgba(110,168,255,0.22)] bg-[rgba(110,168,255,0.08)] text-[#C9DCFF]",
  warning: "border-[rgba(245,180,82,0.24)] bg-[rgba(245,180,82,0.08)] text-[#F6D9A8]",
};

const iconStyles: Record<Kind, string> = {
  success: "text-[#36C98F]",
  error: "text-[#F36A6A]",
  info: "text-[#7FB0FF]",
  warning: "text-[#F5B452]",
};

const icons: Record<Kind, React.ComponentType<{ className?: string }>> = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
  warning: AlertCircle,
};

export function Alert({
  kind = "info",
  title,
  children,
  className,
}: {
  kind?: Kind;
  title?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  const Icon = icons[kind];
  return (
    <div
      className={cn("flex gap-3 rounded-xl border px-4 py-3 text-[13px] backdrop-blur-[2px]", styles[kind], className)}
      role="status"
    >
      <Icon className={cn("h-4 w-4 shrink-0 mt-0.5", iconStyles[kind])} />
      <div className="min-w-0">
        {title ? <p className="font-medium text-[#FAFAFA]">{title}</p> : null}
        {children ? <div className={cn(title ? "mt-1" : "", "text-[13px] leading-relaxed opacity-90")}>{children}</div> : null}
      </div>
    </div>
  );
}
