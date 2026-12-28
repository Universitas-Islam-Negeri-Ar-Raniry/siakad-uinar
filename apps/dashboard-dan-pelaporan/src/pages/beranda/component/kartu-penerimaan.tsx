import { Button } from "@/components/ui/button";
import type { Dashboard } from "../utils";
import DaftarBar from "./daftar-bar";
import Kartu from "./kartu";

type Props = {
   data: Dashboard["penerimaan"];
   periode: string;
   onPilihPeriode: (idPeriode: number) => void;
   className?: string;
};

export default function KartuPenerimaan({ data, periode, onPilihPeriode, className }: Readonly<Props>) {
   const { periode_terakhir: terakhir } = data;

   return (
      <Kartu judul="Penerimaan mahasiswa baru" keterangan={`Masuk pada ${periode}`} className={className}>
         {data.pendaftar > 0 ? (
            <DaftarBar
               total={data.pendaftar}
               items={[
                  { label: "Pendaftar (sudah membayar formulir)", jumlah: data.pendaftar },
                  { label: "Diterima", jumlah: data.diterima },
                  { label: "Lunas daftar ulang", jumlah: data.daftar_ulang },
                  { label: "Sudah punya NIM", jumlah: data.nim },
               ]}
            />
         ) : (
            <div className="flex flex-col items-start gap-3 text-sm">
               <p className="text-muted-foreground">
                  Tidak ada pendaftar pada periode ini.
                  {terakhir && ` Data terakhir ada pada ${terakhir.nama}.`}
               </p>
               {terakhir && (
                  <Button variant="outline" size="sm" onClick={() => onPilihPeriode(terakhir.id_periode)}>
                     Buka {terakhir.nama}
                  </Button>
               )}
            </div>
         )}
      </Kartu>
   );
}
