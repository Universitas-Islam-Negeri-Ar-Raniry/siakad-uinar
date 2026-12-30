import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { FileText } from "lucide-react";
import Arah from "../../component/arah";
import DaftarPeringkat from "../../component/daftar-peringkat";
import KartuBagian from "../../component/kartu-bagian";
import { formatDesimal, persenPerubahan } from "../../utils";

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

export default function KartuPeringkat({ judul, info, periode, nilai, lalu, namaLalu, format, baris, kosong }: Readonly<Props>) {
   const persen = persenPerubahan(nilai, lalu);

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

         {baris.length > 0 ? (
            <DaftarPeringkat
               judul={judul}
               baris={baris}
               arahAwal="turun"
               tampilkan={(prodi) => <span className="font-medium tabular-nums">{format(prodi.nilai)}</span>}
            />
         ) : (
            <p className="text-muted-foreground">{kosong}</p>
         )}
      </KartuBagian>
   );
}
