import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Check, X } from "lucide-react";
import { LABEL_ITEM, persenLengkap, statusItem, teksBerkas, teksPilihan, type ItemKelengkapan, type KelengkapanRow } from "../utils";

const keterangan = (row: KelengkapanRow, item: ItemKelengkapan) => {
   if (item === "berkas") return ` (${teksBerkas(row.item.berkas)})`;
   if (item === "pilihan") return ` (${teksPilihan(row.item.pilihan)})`;
   return "";
};

/** Ikon lengkap/kurang per item dengan tooltip, plus bar persentase item yang lengkap. */
export default function ItemKelengkapan({ row }: Readonly<{ row: KelengkapanRow }>) {
   const persen = persenLengkap(row);
   return (
      <div className="min-w-48 space-y-1.5">
         <ul className="flex flex-wrap gap-1" aria-label={`Kelengkapan ${row.nama_mahasiswa}`}>
            {statusItem(row).map(({ item, lengkap }) => {
               const teks = `${LABEL_ITEM[item]}${keterangan(row, item)}: ${lengkap ? "lengkap" : "belum"}`;
               const Ikon = lengkap ? Check : X;
               return (
                  <li key={item}>
                     <Tooltip>
                        <TooltipTrigger asChild>
                           <span
                              tabIndex={0}
                              aria-label={teks}
                              className={cn(
                                 "inline-flex size-6 items-center justify-center rounded-full border focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                                 lengkap
                                    ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                                    : "border-destructive/30 bg-destructive/10 text-destructive",
                              )}
                           >
                              <Ikon className="size-3.5" aria-hidden />
                           </span>
                        </TooltipTrigger>
                        <TooltipContent>{teks}</TooltipContent>
                     </Tooltip>
                  </li>
               );
            })}
         </ul>
         <div className="flex items-center gap-2">
            <div role="progressbar" aria-label="Persentase kelengkapan" aria-valuenow={persen} aria-valuemin={0} aria-valuemax={100} className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
               <div className={cn("h-full rounded-full", persen === 100 ? "bg-emerald-500" : "bg-primary")} style={{ width: `${persen}%` }} />
            </div>
            <span className="text-xs text-muted-foreground tabular-nums">{persen}%</span>
         </div>
      </div>
   );
}
