import { DetailSection } from "@/components/section-panel";
import { StatusJadwalBadge } from "@/components/status-jadwal-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { joinNullable } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { CalendarDays, ChevronLeft, ChevronRight, Clock, MapPin, User } from "lucide-react";
import { useState } from "react";
import {
   endpoint,
   formatHari,
   formatRentangMinggu,
   geserMinggu,
   kelompokkanPerHari,
   toTanggalString,
   type JadwalKuliah,
   type JadwalMingguIni,
} from "./utils";

function ItemJadwal({ item }: { item: JadwalKuliah }) {
   const jam = item.jam_mulai && item.jam_selesai ? `${item.jam_mulai} - ${item.jam_selesai}` : "Jam belum diatur";
   const ruang = item.ruang ? joinNullable(item.ruang.kode, item.ruang.nama) : "Ruang belum diatur";
   const dosen = joinNullable(item.dosen.nama_dosen_pengajar) || "-";

   return (
      <div className="rounded-lg border p-3">
         <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
               <div className="font-medium">{item.matakuliah.nama}</div>
               <div className="text-muted-foreground text-sm">
                  {item.matakuliah.kode} · Kelas {item.kelas} · {Number(item.matakuliah.sks)} SKS
               </div>
            </div>
            <div className="flex flex-wrap items-center gap-1">
               <Badge variant="outline">
                  {item.jenis_pertemuan} · sesi {Number(item.sesi)}
               </Badge>
               <StatusJadwalBadge status={item.status_jadwal ?? undefined} />
            </div>
         </div>
         <div className="text-muted-foreground mt-2 grid gap-1 text-sm sm:grid-cols-3">
            <span className="flex items-center gap-1.5">
               <Clock className="size-4 shrink-0" /> {jam}
            </span>
            <span className="flex items-center gap-1.5">
               <MapPin className="size-4 shrink-0" /> {ruang}
            </span>
            <span className="flex items-center gap-1.5">
               <User className="size-4 shrink-0" /> {dosen}
            </span>
         </div>
         {item.rencana_materi && <div className="mt-2 text-sm">{item.rencana_materi}</div>}
      </div>
   );
}

export default function Index() {
   const [tanggal, setTanggal] = useState<string>("");

   const { content, isLoading } = useGetQueryDetail<JadwalMingguIni>({
      endpoint,
      params: tanggal ? { tanggal } : undefined,
      forceEnable: true,
   });

   const minggu = content.minggu;
   const hariIni = toTanggalString(new Date());
   const hari = minggu ? kelompokkanPerHari(minggu.mulai, content.jadwal ?? []) : [];
   const isMingguIni = !!minggu && hariIni >= minggu.mulai && hariIni <= minggu.selesai;

   return (
      <Skeleton loading={isLoading && !minggu} name="jadwal_minggu_ini">
         <Card>
            <CardHeader>
               <CardTitle>Jadwal {isMingguIni ? "Minggu Ini" : "Perkuliahan"}</CardTitle>
               <CardDescription>{minggu ? formatRentangMinggu(minggu.mulai, minggu.selesai) : "Memuat jadwal..."}</CardDescription>
               <CardAction>
                  <ButtonGroup>
                     <Button
                        variant="outline"
                        size="icon"
                        aria-label="Minggu sebelumnya"
                        disabled={!minggu}
                        onClick={() => minggu && setTanggal(geserMinggu(minggu.mulai, -1))}
                     >
                        <ChevronLeft />
                     </Button>
                     <Button variant="outline" disabled={isMingguIni} onClick={() => setTanggal("")}>
                        Minggu ini
                     </Button>
                     <Button
                        variant="outline"
                        size="icon"
                        aria-label="Minggu berikutnya"
                        disabled={!minggu}
                        onClick={() => minggu && setTanggal(geserMinggu(minggu.mulai, 1))}
                     >
                        <ChevronRight />
                     </Button>
                  </ButtonGroup>
               </CardAction>
            </CardHeader>
            <CardContent className="space-y-5">
               {hari.map(({ tanggal: tanggalHari, jadwal }) => {
                  const isHariIni = tanggalHari === hariIni;

                  return (
                     <DetailSection
                        key={tanggalHari}
                        icon={CalendarDays}
                        title={formatHari(tanggalHari)}
                        description={jadwal.length > 0 ? `${jadwal.length} perkuliahan.` : "Tidak ada perkuliahan."}
                        badge={isHariIni && <Badge>hari ini</Badge>}
                     >
                        {jadwal.length > 0 && jadwal.map((item) => <ItemJadwal key={item.id} item={item} />)}
                     </DetailSection>
                  );
               })}
            </CardContent>
         </Card>
      </Skeleton>
   );
}
