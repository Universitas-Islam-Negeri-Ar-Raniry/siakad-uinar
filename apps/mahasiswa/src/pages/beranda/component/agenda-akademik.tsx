import { Badge } from "@/components/ui/badge";
import type { KalenderAkademik } from "../../jadwal/kalender-akademik/utils";
import { formatRentangTanggal, getStatusKegiatan } from "../../jadwal/kalender-akademik/utils";
import { formatBulanSingkat, formatTanggalAngka } from "../utils";
import { EmptyText } from "./section-card";

export function AgendaAkademik({ data, hariIni }: Readonly<{ data: KalenderAkademik[]; hariIni: string }>) {
   if (data.length === 0) {
      return <EmptyText>Tidak ada agenda akademik yang akan datang.</EmptyText>;
   }

   return (
      <ol className="flex flex-col gap-3.5">
         {data.map((item) => (
            <li key={item.id} className="flex items-start gap-3">
               <span className="flex w-12 shrink-0 flex-col items-center rounded-xl border py-1 leading-tight">
                  <span className="text-muted-foreground text-[11px]">{formatBulanSingkat(item.tanggal_mulai)}</span>
                  <span className="text-base font-semibold tabular-nums">{formatTanggalAngka(item.tanggal_mulai)}</span>
               </span>
               <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="flex flex-wrap items-center gap-2">
                     <span className="font-medium">{item.libur_akademik?.nama ?? item.kegiatan_akademik.nama}</span>
                     {getStatusKegiatan(item, hariIni) === "BERLANGSUNG" && <Badge variant="secondary">Berlangsung</Badge>}
                  </span>
                  <span className="text-muted-foreground text-xs">{formatRentangTanggal(item.tanggal_mulai, item.tanggal_selesai)}</span>
               </span>
            </li>
         ))}
      </ol>
   );
}
