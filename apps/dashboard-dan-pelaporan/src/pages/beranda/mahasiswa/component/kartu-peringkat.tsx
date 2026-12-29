import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ArrowUpDown, FileText } from "lucide-react";
import { useState } from "react";
import Arah from "../../component/arah";
import { formatDesimal } from "../../utils";
import { persenPerubahan, urutkan, type Arah as ArahUrut } from "../utils";
import KartuBagian from "./kartu-bagian";

type Props = {
   judul: string;
   info: string;
   periode: string;
   nilai: number | null;
   lalu: number | null;
   namaLalu: string | null;
   format: (nilai: number) => string;
   baris: { id: string; nama: string; nilai: number }[];
   kosong: string;
};

/** Baris yang muat tanpa menggulir; sisanya tidak ikut direkam sebagai skeleton. */
const BARIS_TERLIHAT = 6;

export default function KartuPeringkat({ judul, info, periode, nilai, lalu, namaLalu, format, baris, kosong }: Readonly<Props>) {
   const [arah, setArah] = useState<ArahUrut>("turun");
   const persen = persenPerubahan(nilai, lalu);
   const daftar = urutkan(baris, (item) => item.nilai, arah);

   return (
      <KartuBagian judul={judul} info={info} periode={periode}>
         <div className="flex items-center gap-3">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-500 dark:bg-blue-400/15 dark:text-blue-300">
               <FileText className="size-7" aria-hidden="true" />
            </span>
            <div className="min-w-0">
               <p className="text-2xl font-semibold tabular-nums">{nilai === null ? "—" : format(nilai)}</p>
               {persen === null ? (
                  <p className="text-muted-foreground text-xs">Belum ada pembanding dari periode lalu</p>
               ) : (
                  <Tooltip>
                     <TooltipTrigger asChild>
                        <p className="text-muted-foreground w-fit text-xs">
                           <Arah selisih={persen}>{formatDesimal(Math.abs(persen))}%</Arah> dari periode lalu
                        </p>
                     </TooltipTrigger>
                     <TooltipContent>
                        {namaLalu}: {lalu === null ? "—" : format(lalu)}
                     </TooltipContent>
                  </Tooltip>
               )}
            </div>
         </div>

         {daftar.length > 0 ? (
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
                  className="[&::-webkit-scrollbar-thumb]:bg-border max-h-66 overflow-y-auto [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full"
               >
                  <ol>
                     {daftar.map((prodi, i) => (
                        <li
                           key={prodi.id}
                           data-tanpa-skeleton={i >= BARIS_TERLIHAT || undefined}
                           className="hover:bg-muted/50 flex h-11 items-center gap-3 pr-3"
                        >
                           <span
                              className="flex h-6 min-w-7 shrink-0 items-center justify-center rounded-md bg-blue-600 px-1 text-xs font-medium text-white tabular-nums"
                              aria-hidden="true"
                           >
                              {String(i + 1).padStart(2, "0")}
                           </span>
                           <span className="line-clamp-2 min-w-0 flex-1 leading-tight" title={prodi.nama}>
                              {prodi.nama}
                           </span>
                           <span className="font-medium tabular-nums">{format(prodi.nilai)}</span>
                        </li>
                     ))}
                  </ol>
               </div>
            </div>
         ) : (
            <p className="text-muted-foreground">{kosong}</p>
         )}
      </KartuBagian>
   );
}
