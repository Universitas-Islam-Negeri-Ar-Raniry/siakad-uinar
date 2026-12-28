import { Badge } from "@/components/ui/badge";
import { cn, formatTanggalID } from "@/lib/utils";
import { Check } from "lucide-react";
import type { StatistikData } from "../types";
import { indeksTahap, LANGKAH_TAHAP, teksTahap } from "../utils";

type Props = { lingkup: StatistikData["lingkup"]; berjalan: StatistikData["berjalan"] };

export function HeroBerjalan({ lingkup, berjalan }: Readonly<Props>) {
   const posisi = berjalan ? indeksTahap(berjalan.tahap.kode) : -1;

   return (
      <section className="from-primary to-primary/75 text-primary-foreground flex flex-col gap-4 rounded-xl bg-gradient-to-br p-5">
         <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
               <div className="flex items-center gap-2">
                  <Badge variant="outline" className="border-primary-foreground/40 text-primary-foreground">
                     berjalan
                  </Badge>
                  <span className="truncate text-sm opacity-90">{lingkup.label}</span>
               </div>
               <h2 className="mt-1 text-xl font-semibold">{berjalan ? berjalan.label : "Belum ada periode pendaftaran berjalan"}</h2>
            </div>
            {berjalan && (
               <Badge className="bg-primary-foreground text-primary">
                  {teksTahap(berjalan.tahap, (tanggal) => formatTanggalID(tanggal, "dd MMM"))}
               </Badge>
            )}
         </div>
         <ol className="grid grid-cols-5 gap-2">
            {LANGKAH_TAHAP.map((nama, i) => {
               const selesai = i < posisi;
               const kini = i === posisi;
               return (
                  <li
                     key={nama}
                     className={cn("flex min-w-0 flex-col items-center gap-1.5 text-center", !selesai && !kini && "opacity-70")}
                  >
                     <span
                        className={cn(
                           "flex size-7 items-center justify-center rounded-full border text-xs font-semibold",
                           kini ? "bg-primary-foreground text-primary border-primary-foreground" : "border-primary-foreground/60",
                           selesai && "bg-primary-foreground/25",
                        )}
                        aria-current={kini ? "step" : undefined}
                     >
                        {selesai ? <Check className="size-4" aria-hidden="true" /> : i + 1}
                     </span>
                     <span className={cn("text-[11px] leading-tight sm:text-xs", kini && "font-semibold")}>{nama}</span>
                  </li>
               );
            })}
         </ol>
      </section>
   );
}
