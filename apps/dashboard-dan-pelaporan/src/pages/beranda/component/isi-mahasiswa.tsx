import type { Dashboard } from "../utils";
import PieStatus from "./pie-status";
import RingkasanMahasiswa from "./ringkasan-mahasiswa";
import TautanDetail from "./tautan-detail";

type Props = { data: Dashboard["mahasiswa"] };

export default function IsiMahasiswa({ data }: Readonly<Props>) {
   return (
      <div className="flex flex-1 flex-col gap-4">
         <div className="grid flex-1 gap-4 sm:grid-cols-2">
            {data.total > 0 ? (
               <PieStatus status={data.status} total={data.total} />
            ) : (
               <p className="text-muted-foreground text-sm">Belum ada status mahasiswa pada periode ini.</p>
            )}
            <div className="max-sm:border-t max-sm:pt-4 sm:border-l sm:pl-4">
               <RingkasanMahasiswa data={data} />
            </div>
         </div>
         <div className="flex justify-end border-t pt-3">
            <TautanDetail ke="/beranda/mahasiswa" judul="Mahasiswa" />
         </div>
      </div>
   );
}
