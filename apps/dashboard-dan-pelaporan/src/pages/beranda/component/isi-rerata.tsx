import type { ReactNode } from "react";
import { formatPersen } from "../utils";
import Gauge from "./gauge";
import LabelPersen from "./label-persen";

type Props = {
   judul: string;
   nilai: number;
   total: number;
   perProdi: { id: string; nama: string; nilai: number; total: number }[];
   keterangan: string;
   kosong: string;
   /** Tombol atau tautan menuju rinciannya. */
   detail: ReactNode;
};

/** Baris yang muat tanpa menggulir di kartu tersempit; sisanya tidak ikut direkam sebagai skeleton. */
const BARIS_TERLIHAT = 5;

export default function IsiRerata({ judul, nilai, total, perProdi, keterangan, kosong, detail }: Readonly<Props>) {
   return (
      <div className="flex flex-1 flex-col gap-4">
         {total === 0 ? (
            <p className="text-muted-foreground text-sm">{kosong}</p>
         ) : (
            <>
               <div className="flex flex-col gap-1">
                  <Gauge nilai={nilai} total={total} teks={formatPersen(nilai, total)} label={judul} />
                  <p className="text-muted-foreground text-center text-xs">{keterangan}</p>
               </div>
               <ul
                  className="focus-visible:ring-ring/50 flex max-h-48 flex-col gap-2 overflow-y-auto rounded-md text-sm outline-none focus-visible:ring-3"
                  tabIndex={0}
                  aria-label={`${judul} per program studi`}
               >
                  {perProdi.map((prodi, i) => (
                     <li key={prodi.id} data-tanpa-skeleton={i >= BARIS_TERLIHAT || undefined} className="flex items-baseline gap-3">
                        <LabelPersen nilai={prodi.nilai} total={prodi.total} />
                        <span className="min-w-0">{prodi.nama}</span>
                     </li>
                  ))}
               </ul>
            </>
         )}
         <div className="mt-auto flex justify-end border-t pt-3">{detail}</div>
      </div>
   );
}
