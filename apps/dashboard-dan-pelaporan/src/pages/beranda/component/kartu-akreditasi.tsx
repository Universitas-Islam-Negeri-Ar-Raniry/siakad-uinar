import { formatAngka, formatTanggal, type Dashboard } from "../utils";
import DaftarBar from "./daftar-bar";
import Kartu from "./kartu";

export default function KartuAkreditasi({ data }: Readonly<{ data: Dashboard["akreditasi"] }>) {
   const { perguruan_tinggi: pt } = data;

   return (
      <Kartu judul="Akreditasi" keterangan="Kondisi hari ini, tidak mengikuti periode">
         <div className="flex flex-col gap-0.5">
            <span className="text-muted-foreground text-sm">Perguruan tinggi</span>
            <span className="text-2xl font-semibold">{pt?.peringkat ?? "Belum diisi"}</span>
            {pt?.tanggal_berakhir && (
               <span className="text-muted-foreground text-xs">Berlaku sampai {formatTanggal(pt.tanggal_berakhir)}</span>
            )}
         </div>
         <div className="flex flex-col gap-3 border-t pt-5">
            <span className="text-muted-foreground text-sm">{formatAngka(data.total)} program studi aktif</span>
            {data.total > 0 && (
               <DaftarBar
                  total={data.total}
                  items={[
                     ...data.per_peringkat.map(({ peringkat, jumlah }) => ({ label: peringkat, jumlah })),
                     ...(data.belum_diisi > 0 ? [{ label: "Belum diisi", jumlah: data.belum_diisi, redup: true }] : []),
                  ]}
               />
            )}
         </div>
      </Kartu>
   );
}
