import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { CircleAlert, CircleCheck, CircleMinus, type LucideIcon } from "lucide-react";
import Arah from "../../component/arah";
import KartuBagian from "../../component/kartu-bagian";
import { formatAngka, formatDesimal, persenPerubahan } from "../../utils";
import { persenIndikator, teksPersen, tingkatPersen, type Indikator } from "../utils";

type Props = {
   judul: string;
   info: string;
   keterangan: string;
   satuan: string;
   /** Null bila datanya belum dicatat di SIAKAD. */
   data: Indikator | null;
   lalu: Indikator | null;
   namaLalu: string | null;
   /** Catatan saat masih ada yang kurang, misalnya "12 kelas belum terlaksana". */
   kurang: (sisa: string) => string;
   lengkap: string;
   kosong: string;
};

const GAYA = {
   baik: { isi: "bg-blue-600 dark:bg-blue-500", teks: "text-blue-700 dark:text-blue-400" },
   cukup: { isi: "bg-amber-500", teks: "text-amber-700 dark:text-amber-400" },
   rendah: { isi: "bg-red-500", teks: "text-red-700 dark:text-red-400" },
};

export default function KartuMetrik(props: Readonly<Props>) {
   const { judul, info, keterangan, satuan, data, lalu, namaLalu, kurang, lengkap, kosong } = props;
   const persen = persenIndikator(data);
   const persenLalu = persenIndikator(lalu);
   const perubahan = persenPerubahan(persen, persenLalu);
   const gaya = persen === null ? null : GAYA[tingkatPersen(persen)];
   const sisa = data ? data.total - data.nilai : 0;

   let catatan: { ikon: LucideIcon; teks: string };
   if (persen === null) catatan = { ikon: CircleMinus, teks: kosong };
   else if (sisa > 0) catatan = { ikon: CircleAlert, teks: kurang(formatAngka(sisa)) };
   else catatan = { ikon: CircleCheck, teks: lengkap };
   const Ikon = catatan.ikon;

   return (
      <KartuBagian judul={judul} info={info} periode={keterangan}>
         <div>
            <p className="tabular-nums">
               <span className="text-3xl font-bold">{data ? formatAngka(data.nilai) : "—"}</span>
               {data && (
                  <span className="text-muted-foreground text-base">
                     {" "}
                     / {formatAngka(data.total)} {satuan}
                  </span>
               )}
            </p>
            {perubahan === null ? (
               <p className="text-muted-foreground text-xs">Belum ada pembanding dari periode lalu</p>
            ) : (
               <Tooltip>
                  <TooltipTrigger asChild>
                     <p className="text-muted-foreground w-fit text-xs">
                        <Arah selisih={perubahan}>{formatDesimal(Math.abs(perubahan))}%</Arah> dari periode lalu
                     </p>
                  </TooltipTrigger>
                  <TooltipContent>
                     {namaLalu}: {teksPersen(persenLalu)}
                  </TooltipContent>
               </Tooltip>
            )}
         </div>

         <Tooltip>
            <TooltipTrigger asChild>
               <div className="mt-auto flex flex-col gap-2">
                  <div className="flex justify-between gap-2">
                     <span className="text-muted-foreground">Persentase</span>
                     <span className="font-semibold tabular-nums">{teksPersen(persen)}</span>
                  </div>
                  <div
                     role="progressbar"
                     aria-label={judul}
                     aria-valuemin={0}
                     aria-valuemax={100}
                     aria-valuenow={persen ?? undefined}
                     aria-valuetext={persen === null ? kosong : teksPersen(persen)}
                     className="bg-muted h-2 overflow-hidden rounded-full"
                  >
                     <div className={cn("h-full rounded-full", gaya?.isi)} style={{ width: `${persen ?? 0}%` }} />
                  </div>
               </div>
            </TooltipTrigger>
            <TooltipContent>
               {data && data.total > 0 ? `${formatAngka(data.nilai)} dari ${formatAngka(data.total)} ${satuan}` : kosong}
            </TooltipContent>
         </Tooltip>

         <p className={cn("flex items-start gap-1.5 text-xs", gaya?.teks ?? "text-muted-foreground")}>
            <Ikon className="mt-px size-3.5 shrink-0" aria-hidden="true" />
            {catatan.teks}
         </p>
      </KartuBagian>
   );
}
