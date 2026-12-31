import { cn, statusLabel, statusTone } from "@/lib/utils";

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const dotColor =
    status === "available"
      ? "bg-[#36C98F]"
      : status === "linked"
        ? "bg-[#F47700]"
        : "bg-[#7E848F]";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium whitespace-nowrap",
        statusTone(status),
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", dotColor)} aria-hidden="true" />
      {statusLabel(status)}
    </span>
  );
}
