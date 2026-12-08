import type { PropertyStatus } from "@/generated/prisma/enums";
import { cn } from "@/lib/utils";
import { STATUS_LABELS } from "@/modules/properties/status";

const styles: Record<PropertyStatus, string> = {
  DRAFT: "bg-slate-200 text-slate-800",
  IN_REVIEW: "bg-amber-100 text-amber-900",
  RETURNED: "bg-red-100 text-red-900",
  APPROVED: "bg-emerald-100 text-emerald-900",
};

export function StatusBadge({ status }: { status: PropertyStatus }) {
  return (
    <span className={cn("inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap", styles[status])}>
      {STATUS_LABELS[status]}
    </span>
  );
}
