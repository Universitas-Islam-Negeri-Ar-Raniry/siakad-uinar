import { DataPerPeriode } from "@/components/data-per-periode";
import { DaftarPertemuan } from "@/components/daftar-pertemuan";
import { DetailSection } from "@/components/detail-section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { formatJam, formatPengajar, formatRuang, type Matakuliah, type Pengajar, type Pertemuan, type Waktu } from "@/lib/jadwal";
import { cn } from "@/lib/utils";
import { CalendarDays, ChevronDown, Clock, MapPin, User } from "lucide-react";
import { useState } from "react";

interface Kelas {
   id: string;
   nama: string;
   matakuliah: Matakuliah;
   dosen: Pengajar[];
   jadwal_rutin: (Waktu & { jumlah_pertemuan: number }) | null;
   progres: { selesai: number; total: number };
   pertemuan: Pertemuan[];
}

function KartuKelas({ kelas }: { kelas: Kelas }) {
   const [open, setOpen] = useState(false);

   const { jadwal_rutin, matakuliah, pertemuan, progres } = kelas;
   const persen = progres.total > 0 ? Math.min(100, Math.round((progres.selesai / progres.total) * 100)) : 0;

   return (
      <Collapsible open={open} onOpenChange={setOpen} className="rounded-lg border">
         <div className="space-y-3 p-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
               <div>
                  <div className="font-medium">{matakuliah.nama}</div>
                  <div className="text-sm text-muted-foreground">
                     {matakuliah.kode} · Kelas {kelas.nama} · {matakuliah.sks} SKS
                  </div>
               </div>
               {jadwal_rutin && (
                  <Badge variant="outline">
                     {jadwal_rutin.nama_hari} · {jadwal_rutin.jumlah_pertemuan}x pertemuan
                  </Badge>
               )}
            </div>
            <div className="grid gap-1 text-sm text-muted-foreground sm:grid-cols-3">
               <span className="flex items-center gap-1.5">
                  <Clock className="size-4 shrink-0" aria-hidden="true" />
                  {jadwal_rutin ? formatJam(jadwal_rutin.jam_mulai, jadwal_rutin.jam_selesai) : "Belum terjadwal"}
               </span>
               <span className="flex items-center gap-1.5">
                  <MapPin className="size-4 shrink-0" aria-hidden="true" />
                  {jadwal_rutin ? formatRuang(jadwal_rutin.ruang) : "-"}
               </span>
               <span className="flex items-center gap-1.5">
                  <User className="size-4 shrink-0" aria-hidden="true" />
                  {formatPengajar(kelas.dosen)}
               </span>
            </div>
            <div className="space-y-1">
               <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Progres perkuliahan</span>
                  <span className="tabular-nums">
                     {progres.selesai}/{progres.total} pertemuan
                  </span>
               </div>
               <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${persen}%` }} />
               </div>
            </div>
            <CollapsibleTrigger asChild>
               <Button variant="ghost" size="sm" className="w-full">
                  {open ? "Sembunyikan pertemuan" : `Lihat semua pertemuan (${pertemuan.length})`}
                  <ChevronDown className={cn("transition-transform", open && "rotate-180")} />
               </Button>
            </CollapsibleTrigger>
         </div>
         <CollapsibleContent className="border-t">
            <DaftarPertemuan pertemuan={pertemuan} />
         </CollapsibleContent>
      </Collapsible>
   );
}

/** Data dari API sudah terurut menurut hari, sehingga urutan kelompoknya mengikuti urutan hari. */
const kelompokkanPerHari = (kelas: Kelas[]) => {
   const namaHari = (item: Kelas) => item.jadwal_rutin?.nama_hari ?? "Belum terjadwal";

   return [...new Set(kelas.map(namaHari))].map((hari) => ({ hari, items: kelas.filter((item) => namaHari(item) === hari) }));
};

export default function Index() {
   return (
      <DataPerPeriode<Kelas>
         endpoint="/jadwal/jadwal-semester"
         name="jadwal_semester"
         title="Jadwal Semester"
         description="Jadwal rutin dan seluruh pertemuan dari kelas yang Anda ajar pada periode terpilih."
         kosong={{
            title: "Jadwal semester belum tersedia",
            description: "Jadwal akan muncul setelah Anda ditetapkan sebagai pengajar kelas.",
         }}
      >
         {(kelas) => (
            <div className="space-y-5">
               <p className="text-sm text-muted-foreground">
                  {kelas.length} kelas · {kelas.reduce((total, item) => total + item.matakuliah.sks, 0)} SKS
               </p>
               {kelompokkanPerHari(kelas).map(({ hari, items }) => (
                  <DetailSection key={hari} icon={CalendarDays} title={hari} description={`${items.length} kelas.`}>
                     {items.map((item) => (
                        <KartuKelas key={item.id} kelas={item} />
                     ))}
                  </DetailSection>
               ))}
            </div>
         )}
      </DataPerPeriode>
   );
}
