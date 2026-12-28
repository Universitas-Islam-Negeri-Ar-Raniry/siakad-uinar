import { formatAngka, formatDesimal, type Dashboard } from "../utils";
import Angka from "./angka";
import DonatStatus from "./donat-status";
import Kartu from "./kartu";

type Props = { data: Dashboard["mahasiswa"]; periode: string; className?: string };

export default function KartuMahasiswa({ data, periode, className }: Readonly<Props>) {
   if (data.total === 0) {
      return (
         <Kartu judul="Mahasiswa" className={className}>
            <p className="text-muted-foreground text-sm">Belum ada status mahasiswa pada periode {periode}.</p>
         </Kartu>
      );
   }

   const totalKeluar = data.keluar.reduce((total, item) => total + item.jumlah, 0);

   return (
      <Kartu judul="Mahasiswa" keterangan="Menurut status semester" className={className}>
         <DonatStatus status={data.status} total={data.total} />
         <dl className="grid gap-4 border-t pt-5 sm:grid-cols-2">
            <Angka
               label="Rerata IPS mahasiswa aktif"
               nilai={formatDesimal(data.rerata_ips)}
               keterangan={
                  data.aktif_tanpa_ips > 0 ? `${formatAngka(data.aktif_tanpa_ips)} mahasiswa dengan IPS 0 tidak dihitung` : undefined
               }
            />
            <Angka
               label="Keluar selain lulus"
               nilai={formatAngka(totalKeluar)}
               keterangan={data.keluar.map((item) => `${item.nama} ${formatAngka(item.jumlah)}`).join(", ") || undefined}
            />
         </dl>
      </Kartu>
   );
}
