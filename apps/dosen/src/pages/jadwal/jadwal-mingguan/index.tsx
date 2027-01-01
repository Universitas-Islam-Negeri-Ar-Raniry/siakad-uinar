import { DetailSection } from "@/components/detail-section";
import { MuatData } from "@/components/muat-data";
import { StatusJadwalBadge } from "@/components/status-jadwal-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { useApiQuery } from "@/hooks/use-api-query";
import { formatJam, formatRuang, type Matakuliah, type Ruang, type StatusJadwal } from "@/lib/jadwal";
import { formatHariTanggal, formatRentang, getSenin, hariIni, tambahHari } from "@/lib/tanggal";
import { CalendarDays, ChevronLeft, ChevronRight, Clock, MapPin } from "lucide-react";
import { useState } from "react";

interface Jadwal {
   id: string;
   sesi: number;
   tanggal: string;
   status_jadwal: StatusJadwal | null;
   rencana_materi: string | null;
   jenis_pertemuan: string;
   jam_mulai: string | null;
   jam_selesai: string | null;
   ruang: Ruang | null;
   matakuliah: Matakuliah;
   kelas: string;
}

function KartuJadwal({ jadwal }: { jadwal: Jadwal }) {
   return (
      <div className="rounded-lg border p-3">
         <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
               <div className="font-medium">{jadwal.matakuliah.nama}</div>
               <div className="text-sm text-muted-foreground">
                  {jadwal.matakuliah.kode} · Kelas {jadwal.kelas} · {jadwal.matakuliah.sks} SKS
               </div>
            </div>
            <div className="flex flex-wrap items-center gap-1">
               <Badge variant="outline">
                  {jadwal.jenis_pertemuan} · sesi {jadwal.sesi}
               </Badge>
               <StatusJadwalBadge status={jadwal.status_jadwal} />
            </div>
         </div>
         <div className="mt-2 grid gap-1 text-sm text-muted-foreground sm:grid-cols-2">
            <span className="flex items-center gap-1.5">
               <Clock className="size-4 shrink-0" aria-hidden="true" /> {formatJam(jadwal.jam_mulai, jadwal.jam_selesai)}
            </span>
            <span className="flex items-center gap-1.5">
               <MapPin className="size-4 shrink-0" aria-hidden="true" /> {formatRuang(jadwal.ruang)}
            </span>
         </div>
         {jadwal.rencana_materi && <div className="mt-2 text-sm">{jadwal.rencana_materi}</div>}
      </div>
   );
}

function DaftarHari({ senin, hari, jadwal }: { senin: string; hari: string; jadwal: Jadwal[] }) {
   if (jadwal.length === 0) {
      return (
         <Empty className="border border-dashed">
            <EmptyHeader>
               <EmptyTitle>Tidak ada jadwal mengajar</EmptyTitle>
               <EmptyDescription>Anda tidak memiliki jadwal mengajar pada minggu ini.</EmptyDescription>
            </EmptyHeader>
         </Empty>
      );
   }

   return (
      <div className="space-y-5">
         {Array.from({ length: 7 }, (_, index) => {
            const tanggal = tambahHari(senin, index);
            const jadwalHari = jadwal.filter((item) => item.tanggal === tanggal);

            return (
               <DetailSection
                  key={tanggal}
                  icon={CalendarDays}
                  title={formatHariTanggal(tanggal)}
                  description={jadwalHari.length > 0 ? `${jadwalHari.length} jadwal mengajar.` : "Tidak ada jadwal mengajar."}
                  badge={tanggal === hari && <Badge>Hari ini</Badge>}
               >
                  {jadwalHari.length > 0 && jadwalHari.map((item) => <KartuJadwal key={item.id} jadwal={item} />)}
               </DetailSection>
            );
         })}
      </div>
   );
}

export default function Index() {
   const hari = hariIni();
   const seninIni = getSenin(hari);
   const [dipilih, setDipilih] = useState<string | null>(null);
   const senin = dipilih ?? seninIni;

   const query = useApiQuery<{ data: { jadwal: Jadwal[] } }>({
      url: "/jadwal/jadwal-mingguan",
      params: { tanggal: senin },
      options: { enabled: true },
   });

   return (
      <Card>
         <CardHeader className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5">
               <CardTitle>Jadwal Mingguan</CardTitle>
               <CardDescription>{formatRentang(senin, tambahHari(senin, 6))}</CardDescription>
            </div>
            <ButtonGroup>
               <Button variant="outline" size="icon" aria-label="Minggu sebelumnya" onClick={() => setDipilih(tambahHari(senin, -7))}>
                  <ChevronLeft />
               </Button>
               <Button variant="outline" disabled={senin === seninIni} onClick={() => setDipilih(null)}>
                  Minggu ini
               </Button>
               <Button variant="outline" size="icon" aria-label="Minggu berikutnya" onClick={() => setDipilih(tambahHari(senin, 7))}>
                  <ChevronRight />
               </Button>
            </ButtonGroup>
         </CardHeader>
         <CardContent>
            <MuatData query={query} name="jadwal_mingguan" title="Jadwal mingguan">
               {({ jadwal }) => <DaftarHari senin={senin} hari={hari} jadwal={jadwal} />}
            </MuatData>
         </CardContent>
      </Card>
   );
}
