import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { formatPersen, formatRupiahRingkas, urutkan } from "../../utils";
import { formatRupiah, formatSumbu, titikSumbu, type BarisUang } from "../utils";

type Props = {
   judul: string;
   baris: BarisUang[];
   /** Nama nilai pada tooltip, misalnya "Pendapatan". */
   sebutan: string;
   warna: string;
   warnaTarget?: string;
   /** Kelas tinggi maksimal area gulir. */
   tinggi?: string;
};

const KOLOM = "grid grid-cols-[1fr_5rem] items-center gap-x-3 sm:grid-cols-[10rem_1fr_5rem]";

/** Batang mendatar per kategori, terbesar lebih dulu. Sumbu ikut di dalam area gulir supaya selalu sejajar dengan batangnya. */
export default function BatangMendatar({ judul, baris, sebutan, warna, warnaTarget, tinggi = "max-h-76" }: Readonly<Props>) {
   const titik = titikSumbu(Math.max(0, ...baris.map(({ nilai, target }) => Math.max(nilai, target ?? 0))));
   const batas = titik[titik.length - 1];
   const persen = (nilai: number) => `${(nilai / batas) * 100}%`;

   return (
      <div
         role="region"
         aria-label={judul}
         tabIndex={0}
         className={cn(
            "focus-visible:ring-ring/50 [&::-webkit-scrollbar-thumb]:bg-border overflow-y-auto rounded-md pr-3 outline-none focus-visible:ring-3 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full",
            tinggi,
         )}
      >
         <ul>
            {urutkan(baris, (item) => item.nilai, "turun").map(({ id, nama, nilai, target }) => (
               <Tooltip key={id}>
                  <TooltipTrigger asChild>
                     <li className={cn(KOLOM, "hover:bg-muted/50")}>
                        <span className="leading-tight max-sm:col-span-2 max-sm:pt-2">{nama}</span>
                        <span className="relative flex h-10 items-center" aria-hidden="true">
                           {titik.map((posisi) => (
                              <span key={posisi} className="absolute inset-y-0 border-l border-dashed" style={{ left: persen(posisi) }} />
                           ))}
                           {target !== undefined && (
                              <span className={cn("absolute h-4 rounded-r-sm", warnaTarget)} style={{ width: persen(target) }} />
                           )}
                           <span className={cn("absolute h-4 rounded-r-sm", warna)} style={{ width: persen(nilai) }} />
                        </span>
                        <span className="text-right font-medium tabular-nums">{formatRupiahRingkas(nilai)}</span>
                     </li>
                  </TooltipTrigger>
                  <TooltipContent className="pointer-events-none flex-col items-start gap-0.5">
                     <span className="font-medium">{nama}</span>
                     <span>
                        {sebutan}: {formatRupiah(nilai)}
                     </span>
                     {target !== undefined && (
                        <span>
                           Target: {formatRupiah(target)} ({formatPersen(nilai, target)} tercapai)
                        </span>
                     )}
                  </TooltipContent>
               </Tooltip>
            ))}
         </ul>
         <div className={cn(KOLOM, "bg-card text-muted-foreground sticky bottom-0 text-xs")} aria-hidden="true">
            <span className="max-sm:hidden" />
            <span className="relative h-6 border-t">
               {titik.map((posisi, i) => (
                  <span
                     key={posisi}
                     className={cn("absolute top-1 tabular-nums", i > 0 && "-translate-x-1/2", i % 2 === 1 && "max-sm:hidden")}
                     style={{ left: persen(posisi) }}
                  >
                     {formatSumbu(posisi)}
                  </span>
               ))}
            </span>
            <span />
         </div>
      </div>
   );
}
