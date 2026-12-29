import { Button } from "@/components/ui/button";
import { Link, useLocation } from "react-router-dom";
import type { Dashboard } from "../utils";
import PieStatus from "./pie-status";
import RingkasanMahasiswa from "./ringkasan-mahasiswa";

type Props = { data: Dashboard["mahasiswa"] };

export default function IsiMahasiswa({ data }: Readonly<Props>) {
   const { search } = useLocation();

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
            <Button asChild variant="link" size="sm" className="text-blue-600 dark:text-blue-400">
               <Link to={{ pathname: "/beranda/mahasiswa", search }} aria-label="Lihat Detail Mahasiswa">
                  Lihat Detail
               </Link>
            </Button>
         </div>
      </div>
   );
}
