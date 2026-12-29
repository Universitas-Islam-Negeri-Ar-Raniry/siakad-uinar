import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { LucideIcon } from "lucide-react";
import Arah from "./arah";

type Props = {
   ikon: LucideIcon;
   nilai: number | null;
   lalu: number | null;
   format: (nilai: number) => string;
   satuan?: string;
   turunBaik?: boolean;
   /** Keterangan di bawah angka; berbeda saat datanya kosong. */
   catatan: string;
   tahun: string;
};

export default function AngkaLulusan({ ikon: Ikon, nilai, lalu, format, satuan = "", turunBaik, catatan, tahun }: Readonly<Props>) {
   const teks = `${format(nilai ?? 0)}${satuan}`;
   // Selisih dihitung dari angka yang tampil, supaya tidak ada panah untuk perubahan yang tidak terlihat.
   const bulat = (angka: number) => Math.round(angka * 100) / 100;
   const selisih = nilai !== null && lalu !== null ? bulat(nilai - lalu) : null;

   return (
      <div className="flex flex-1 flex-col justify-center gap-4">
         <div className="flex items-center gap-3">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-500 dark:bg-blue-400/15 dark:text-blue-300">
               <Ikon className="size-7" aria-hidden="true" />
            </span>
            <div className="min-w-0">
               <Tooltip>
                  <TooltipTrigger asChild>
                     <p className="w-fit text-2xl font-semibold tabular-nums">{teks}</p>
                  </TooltipTrigger>
                  <TooltipContent className="flex-col items-start gap-0.5 tabular-nums">
                     <span>
                        {tahun}: {nilai === null ? "belum ada data" : teks}
                     </span>
                     <span>Tahun akademik lalu: {lalu === null ? "tidak ada data" : `${format(lalu)}${satuan}`}</span>
                  </TooltipContent>
               </Tooltip>
               <p className="text-muted-foreground text-xs">
                  {selisih !== null && (
                     <>
                        <Arah selisih={selisih} turunBaik={turunBaik}>
                           {format(Math.abs(selisih))}
                        </Arah>{" "}
                     </>
                  )}
                  dari tahun akademik lalu
               </p>
            </div>
         </div>
         <p className="text-muted-foreground text-sm">{catatan}</p>
      </div>
   );
}
