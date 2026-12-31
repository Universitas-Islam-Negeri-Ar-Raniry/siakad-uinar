import { DetailItem, DetailList } from "@/components/detail";
import { Badge } from "@/components/ui/badge";
import { enumToLabel, formatTanggalID, isSafeUrl, joinNullable } from "@/lib/utils";
import type { JadwalSidang as Jadwal } from "../utils";

const formatWaktu = ({ jam_mulai, jam_selesai }: Jadwal) => {
   if (!jam_mulai) return undefined;

   return `${jam_mulai}${jam_selesai ? ` - ${jam_selesai}` : ""} WIB`;
};

export function JadwalSidang({ jadwal }: Readonly<{ jadwal: Jadwal }>) {
   return (
      <div className="space-y-2 border-b pb-3 last:border-b-0 last:pb-0">
         <h4 className="flex flex-wrap items-center gap-2 text-sm font-medium">
            {jadwal.tahap}
            {jadwal.mengulang && <Badge variant="outline">mengulang</Badge>}
         </h4>
         <div className="row">
            <DetailList col="6">
               <DetailItem label="Tanggal" value={formatTanggalID(jadwal.tanggal_ujian)} />
               <DetailItem label="Waktu" value={formatWaktu(jadwal)} />
               <DetailItem label="Pelaksanaan" value={enumToLabel(jadwal.jenis_ruangan)} />
               {jadwal.jenis_ruangan === "DARING" ? (
                  <DetailItem
                     label="Tautan"
                     value={
                        isSafeUrl(jadwal.url_ujian) ? (
                           <a
                              href={jadwal.url_ujian}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary underline underline-offset-4"
                           >
                              Buka ruang sidang daring
                           </a>
                        ) : undefined
                     }
                  />
               ) : (
                  <DetailItem label="Ruang" value={jadwal.ruang} />
               )}
            </DetailList>
            <DetailList col="6">
               {jadwal.penguji.length > 0 ? (
                  jadwal.penguji.map((item, index) => (
                     <DetailItem
                        key={item.id}
                        label={`Penguji ${item.penguji_ke ?? index + 1}`}
                        value={joinNullable(item.nip, item.nama)}
                     />
                  ))
               ) : (
                  <DetailItem label="Penguji" value="Belum ditetapkan" />
               )}
            </DetailList>
         </div>
      </div>
   );
}
