import type { LucideIcon } from "lucide-react";
import { Lightbulb } from "lucide-react";
import DaftarPeringkat from "../../component/daftar-peringkat";
import KartuBagian from "../../component/kartu-bagian";
import { formatAngka } from "../../utils";
import type { Baris } from "../utils";

type Props = {
   judul: string;
   info: string;
   periode: string;
   ikon: LucideIcon;
   /** Satuan angka ringkasan, misalnya "jalur". */
   satuan: string;
   keterangan: string;
   baris: Baris[];
   kosong: string;
   catatan?: string | false;
   kelasDaftar?: string;
};

export default function KartuDaftar({
   judul,
   info,
   periode,
   ikon: Ikon,
   satuan,
   keterangan,
   baris,
   kosong,
   catatan,
   kelasDaftar,
}: Readonly<Props>) {
   return (
      <KartuBagian judul={judul} info={info} periode={periode}>
         <div className="flex items-center gap-3">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-500 dark:bg-blue-400/15 dark:text-blue-300">
               <Ikon className="size-7" aria-hidden="true" />
            </span>
            <div className="min-w-0">
               <p className="text-2xl font-semibold tabular-nums">
                  {formatAngka(baris.length)} <span className="text-base font-medium">{satuan}</span>
               </p>
               <p className="text-muted-foreground text-xs">{keterangan}</p>
            </div>
         </div>
         {baris.length > 0 ? (
            <DaftarPeringkat
               judul={judul}
               baris={baris.map(({ id, nama, jumlah }) => ({ id, nama, nilai: jumlah }))}
               arahAwal="turun"
               kelasDaftar={kelasDaftar}
               tampilkan={({ nilai }) => <span className="shrink-0 font-medium tabular-nums">{formatAngka(nilai)}</span>}
            />
         ) : (
            <p className="text-muted-foreground">{kosong}</p>
         )}
         {catatan && (
            <p className="text-muted-foreground mt-auto flex gap-2 border-t pt-4 text-xs">
               <Lightbulb className="text-kategori-2 size-4 shrink-0" aria-hidden="true" />
               {catatan}
            </p>
         )}
      </KartuBagian>
   );
}
