import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { ArrowUpDown } from "lucide-react";
import { useState, type ReactNode } from "react";
import { urutkan, type Arah } from "../utils";

type Baris = { id: string; nama: string; nilai: number | null };

type Props<T extends Baris> = {
   judul: string;
   baris: T[];
   arahAwal: Arah;
   tampilkan: (item: T) => ReactNode;
   /** Rincian saat baris ditunjuk. */
   rincian?: (item: T) => string;
   warnaNomor?: string;
   /** Kelas tambahan untuk area gulir, misalnya tinggi maksimalnya. */
   kelasDaftar?: string;
};

/** Baris yang muat tanpa menggulir; sisanya tidak ikut direkam sebagai skeleton. */
const BARIS_TERLIHAT = 6;

/** Program studi bernomor urut yang arah urutannya bisa dibalik. */
export default function DaftarPeringkat<T extends Baris>({
   judul,
   baris,
   arahAwal,
   tampilkan,
   rincian,
   warnaNomor = "bg-blue-600",
   kelasDaftar,
}: Readonly<Props<T>>) {
   const [arah, setArah] = useState(arahAwal);

   return (
      <div className="flex flex-col">
         <button
            type="button"
            onClick={() => setArah((lama) => (lama === "turun" ? "naik" : "turun"))}
            className="focus-visible:ring-ring/50 flex w-full items-center gap-1 border-b pb-2 text-left outline-none focus-visible:ring-3"
         >
            <span className="text-muted-foreground">Urutkan:</span>
            <span className="font-medium">{arah === "turun" ? "Tertinggi" : "Terendah"}</span>
            <ArrowUpDown className="size-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
         </button>
         <div
            role="region"
            aria-label={`${judul} per program studi`}
            tabIndex={0}
            className={cn(
               "[&::-webkit-scrollbar-thumb]:bg-border max-h-66 overflow-y-auto [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full",
               kelasDaftar,
            )}
         >
            <ol>
               {urutkan(baris, (item) => item.nilai, arah).map((item, i) => {
                  const isi = (
                     <li
                        key={item.id}
                        data-tanpa-skeleton={i >= BARIS_TERLIHAT || undefined}
                        className="hover:bg-muted/50 flex h-11 items-center gap-3 pr-3"
                     >
                        <span
                           className={cn(
                              "flex h-6 min-w-7 shrink-0 items-center justify-center rounded-md px-1 text-xs font-medium text-white tabular-nums",
                              warnaNomor,
                           )}
                           aria-hidden="true"
                        >
                           {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="line-clamp-2 min-w-0 flex-1 leading-tight" title={rincian ? undefined : item.nama}>
                           {item.nama}
                        </span>
                        {tampilkan(item)}
                     </li>
                  );
                  if (!rincian) return isi;

                  return (
                     <Tooltip key={item.id}>
                        <TooltipTrigger asChild>{isi}</TooltipTrigger>
                        <TooltipContent className="pointer-events-none flex-col items-start gap-0.5">
                           <span className="font-medium">{item.nama}</span>
                           <span>{rincian(item)}</span>
                        </TooltipContent>
                     </Tooltip>
                  );
               })}
            </ol>
         </div>
      </div>
   );
}
