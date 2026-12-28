import { Badge } from "@/components/ui/badge";
import { joinNullable } from "@/lib/utils";
import { MapPin } from "lucide-react";
import type { JadwalKuliah } from "../../jadwal/jadwal-minggu-ini/utils";
import { formatHariTanggal } from "../utils";
import { EmptyText } from "./section-card";

type JadwalTerdekatProps = {
   jadwal: JadwalKuliah[];
   hariIni: string;
};

export function JadwalTerdekat({ jadwal, hariIni }: Readonly<JadwalTerdekatProps>) {
   if (jadwal.length === 0) {
      return <EmptyText>Tidak ada jadwal kuliah tersisa minggu ini.</EmptyText>;
   }

   return (
      <ul className="flex flex-col">
         {jadwal.map((item, index) => {
            const ruang = joinNullable(item.ruang?.kode, item.ruang?.nama);

            return (
               <li key={item.id} className="flex flex-wrap items-center gap-4 border-t py-3.5 first:border-t-0 first:pt-0">
                  <div className="flex w-24 flex-col leading-tight">
                     <span className="font-semibold tabular-nums">{item.jam_mulai ?? "--.--"}</span>
                     <span className="text-muted-foreground text-xs">
                        {item.jam_selesai ? `s.d. ${item.jam_selesai}` : item.tanggal === hariIni ? "Hari ini" : ""}
                     </span>
                  </div>
                  <div className="flex min-w-0 flex-[1_1_220px] flex-col gap-0.5">
                     <span className="font-medium">
                        {item.matakuliah.nama} <span className="text-muted-foreground font-normal">· {item.kelas}</span>
                     </span>
                     <span className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs">
                        {item.tanggal !== hariIni && <span>{formatHariTanggal(item.tanggal)}</span>}
                        {ruang && (
                           <span className="inline-flex items-center gap-1">
                              <MapPin className="size-3" aria-hidden="true" />
                              {ruang}
                           </span>
                        )}
                        {item.dosen.nama_dosen_pengajar && <span>{item.dosen.nama_dosen_pengajar}</span>}
                     </span>
                  </div>
                  {index === 0 ? (
                     <Badge>{item.status_jadwal === "DIMULAI" ? "Berlangsung" : "Berikutnya"}</Badge>
                  ) : (
                     <Badge variant="outline">{item.jenis_pertemuan}</Badge>
                  )}
               </li>
            );
         })}
      </ul>
   );
}
