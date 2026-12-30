import { Badge } from "@/components/ui/badge";
import DaftarPeringkat from "../../component/daftar-peringkat";
import Info from "../../component/info";
import KartuBagian from "../../component/kartu-bagian";
import { formatPersen } from "../../utils";
import { formatRupiah, jumlahkan, type BarisUang } from "../utils";

type Props = {
   judul: string;
   info: string;
   periode: string;
   baris: BarisUang[];
   total: { judul: string; info: string };
   warnaNomor?: string;
};

export default function KartuDaftarUang({ judul, info, periode, baris, total, warnaNomor }: Readonly<Props>) {
   const jumlah = jumlahkan(baris);

   return (
      <KartuBagian judul={judul} info={info} periode={periode}>
         <Badge variant="outline">Data contoh</Badge>
         <DaftarPeringkat
            judul={judul}
            baris={baris}
            arahAwal="turun"
            warnaNomor={warnaNomor}
            kelasDaftar="max-h-143 [&_li]:border-b"
            tampilkan={({ nilai }) => <span className="shrink-0 font-medium tabular-nums">{formatRupiah(nilai)}</span>}
            rincian={({ nilai }) => `${formatRupiah(nilai)}, ${formatPersen(nilai, jumlah)} dari ${total.judul}`}
         />
         <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 pt-2">
            <span className="flex items-center gap-1.5">
               {total.judul}
               <Info tentang={total.judul} isi={total.info} />
            </span>
            <span className="text-base font-semibold tabular-nums">{formatRupiah(jumlah)}</span>
         </div>
      </KartuBagian>
   );
}
