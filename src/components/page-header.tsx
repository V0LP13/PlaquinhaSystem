import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  description,
  actions,
  eyebrow,
  className,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  eyebrow?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between animate-fade-in", className)}>
      <div className="min-w-0 space-y-1.5">
        {eyebrow ? (
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7E848F]">{eyebrow}</p>
        ) : null}
        <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.03em] text-[#FAFAFA] leading-tight">
          {title}
        </h1>
        {description ? <p className="text-[14px] leading-relaxed text-[#9296A1] max-w-2xl">{description}</p> : null}
      </div>
      {actions ? <div className="flex items-center gap-2 shrink-0 sm:pt-1">{actions}</div> : null}
    </div>
  );
}
