import { formatAngka, formatDesimal, type Dashboard } from "../utils";
import Angka from "./angka";

export default function RingkasanMahasiswa({ data }: Readonly<{ data: Dashboard["mahasiswa"] }>) {
   const totalKeluar = data.keluar.reduce((total, item) => total + item.jumlah, 0);

   return (
      <dl className="flex min-w-0 flex-col gap-4 *:not-first:border-t *:not-first:pt-4">
         <Angka
            label="Mahasiswa Aktif (Student Body)"
            nilai={formatAngka(data.aktif + data.tanpa_status)}
            keterangan={`${formatAngka(data.aktif)} aktif + ${formatAngka(data.tanpa_status)} tanpa status semester`}
         />
         <Angka
            label="Rerata IPS Mahasiswa"
            nilai={formatDesimal(data.rerata_ips)}
            keterangan={`Dari ${formatAngka(data.aktif)} mahasiswa aktif`}
         />
         <Angka
            label="Mutasi Mahasiswa"
            nilai={formatAngka(totalKeluar)}
            keterangan={
               data.keluar.length > 0 && (
                  <ul className="flex flex-col gap-1 pt-1">
                     {data.keluar.map(({ id, nama, jumlah }) => (
                        <li key={id} className="flex items-baseline justify-between gap-2">
                           <span className="min-w-0">{nama}</span>
                           <span className="text-foreground font-medium tabular-nums">{formatAngka(jumlah)}</span>
                        </li>
                     ))}
                  </ul>
               )
            }
         />
      </dl>
   );
}
