import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatPersen, tingkatCapaian } from "../utils";

const WARNA = {
   baik: "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300",
   cukup: "bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300",
   rendah: "bg-red-100 text-red-800 dark:bg-red-400/15 dark:text-red-300",
};

export default function LabelPersen({ nilai, total }: Readonly<{ nilai: number; total: number }>) {
   return <Badge className={cn("w-14 tabular-nums", WARNA[tingkatCapaian(nilai, total)])}>{formatPersen(nilai, total)}</Badge>;
}
