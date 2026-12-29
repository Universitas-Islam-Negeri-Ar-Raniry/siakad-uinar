import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { CircleAlert } from "lucide-react";
import { formatAngka, formatPersen } from "../utils";
import type { Tracer } from "./tracer-kosong";

const TINGKAT = [
   { kunci: "tinggi", nama: "Tinggi", garis: "stroke-kategori-1", latar: "bg-kategori-1" },
   { kunci: "sedang", nama: "Sedang", garis: "stroke-kategori-4", latar: "bg-kategori-4" },
   { kunci: "rendah", nama: "Rendah", garis: "stroke-kategori-3", latar: "bg-kategori-3" },
] as const;

type Props = { data: Tracer; lulusan: number };

export default function KesesuaianKerja({ data, lulusan }: Readonly<Props>) {
   const { kesesuaian, responden } = data;
   const bagian = (jumlah: number) => (responden > 0 ? (jumlah / responden) * 100 : 0);
   const persen = (jumlah: number, total: number) => (total > 0 ? formatPersen(jumlah, total) : "0%");
   const merah = "font-medium text-red-600 tabular-nums dark:text-red-400";
   const irisan = TINGKAT.map((item, i) => ({
      ...item,
      jumlah: kesesuaian[item.kunci],
      mulai: TINGKAT.slice(0, i).reduce((total, lain) => total + bagian(kesesuaian[lain.kunci]), 0),
   }));

   return (
      <div className="flex flex-1 flex-col gap-3">
         <Tooltip>
            <TooltipTrigger asChild>
               <div className="mx-auto flex flex-col items-center gap-1">
                  <svg viewBox="0 0 100 100" className="size-32 -rotate-90" aria-hidden="true">
                     <circle cx="50" cy="50" r="40" fill="none" strokeWidth="14" className="stroke-blue-100 dark:stroke-blue-400/15" />
                     {irisan
                        .filter(({ jumlah }) => jumlah > 0)
                        .map((item) => (
                           <circle
                              key={item.kunci}
                              cx="50"
                              cy="50"
                              r="40"
                              fill="none"
                              strokeWidth="14"
                              pathLength={100}
                              strokeDasharray={`${bagian(item.jumlah)} 100`}
                              strokeDashoffset={-item.mulai}
                              className={item.garis}
                           />
                        ))}
                  </svg>
                  <span className="font-semibold text-blue-600 tabular-nums dark:text-blue-400">
                     {persen(kesesuaian.tinggi, responden)}
                  </span>
               </div>
            </TooltipTrigger>
            <TooltipContent className="flex-col items-start gap-0.5 tabular-nums">
               {irisan.map((item) => (
                  <span key={item.kunci}>
                     {item.nama}: {formatAngka(item.jumlah)} ({persen(item.jumlah, responden)})
                  </span>
               ))}
            </TooltipContent>
         </Tooltip>
         <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs">
            {TINGKAT.map(({ kunci, nama, latar }) => (
               <li key={kunci} className="flex items-center gap-1.5">
                  <span className={`size-2.5 rounded-full ${latar}`} aria-hidden="true" />
                  {nama}
               </li>
            ))}
         </ul>
         <p className="mt-auto flex items-start gap-2 border-t pt-3 text-sm">
            <CircleAlert className="mt-0.5 size-5 shrink-0 text-red-600 dark:text-red-400" aria-hidden="true" />
            <span className="min-w-0">
               Kesesuaian Bidang Kerja kurang valid karena responden hanya <span className={merah}>{persen(responden, lulusan)}</span>,
               yaitu{" "}
               <span className={merah}>
                  {formatAngka(responden)}/{formatAngka(lulusan)}
               </span>{" "}
               lulusan
            </span>
         </p>
      </div>
   );
}
