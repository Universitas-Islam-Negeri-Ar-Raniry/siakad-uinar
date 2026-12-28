import { cn } from "cn";
import { LABEL_STATUS } from "@/lib/domain/periode";
import type { StatusPeriode } from "@/lib/types";

const WARNA: Record<StatusPeriode, string> = {
   buka: "border-emerald-200 bg-emerald-50 text-emerald-800",
   akan_dibuka: "border-amber-200 bg-amber-50 text-amber-900",
   tutup: "border-border bg-muted text-muted-foreground",
};

export default function StatusPeriodeBadge({ status, className }: { status: StatusPeriode; className?: string }) {
   return (
      <span className={cn("inline-flex h-6 items-center rounded-full border px-2.5 text-xs font-medium", WARNA[status], className)}>
         {LABEL_STATUS[status]}
      </span>
   );
}
