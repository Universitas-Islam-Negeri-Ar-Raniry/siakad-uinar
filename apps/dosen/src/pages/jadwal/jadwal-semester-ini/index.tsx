import { DataPerPeriode } from "@/components/data-per-periode";
import { DetailSection } from "@/components/detail-section";
import { StatusJadwalBadge } from "@/components/status-jadwal-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatJam, formatRuang, type Matakuliah, type Ruang, type StatusJadwal } from "@/lib/jadwal";
import { formatTanggal } from "@/lib/tanggal";
import { cn } from "@/lib/utils";
import { CalendarDays, ChevronDown, Clock, MapPin, User } from "lucide-react";
import { useState } from "react";

interface Waktu {
   nama_hari: string;
   jam_mulai: string | null;
   jam_selesai: string | null;
   ruang: Ruang | null;
}

interface Pertemuan extends Waktu {
   id: string;
   sesi: number;
   tanggal: string;
   jenis_pertemuan: string;
   termasuk_ujian: boolean;
   status_jadwal: StatusJadwal | null;
   dosen: string | null;
}

interface Kelas {
   id: string;
   nama: string;
   matakuliah: Matakuliah;
   dosen: Array<{ nama_dosen_pengajar: string | null; status: "UTAMA" | "PENGGANTI" | null }>;
   jadwal_rutin: (Waktu & { jumlah_pertemuan: number }) | null;
   progres: { selesai: number; total: number };
   pertemuan: Pertemuan[];
}

function DaftarPertemuan({ pertemuan }: { pertemuan: Pertemuan[] }) {
   if (pertemuan.length === 0) {
      return <div className="p-3 text-sm text-muted-foreground">Belum ada pertemuan yang dijadwalkan.</div>;
   }

   return (
      <Table>
         <TableHeader>
            <TableRow>
               <TableHead className="w-16 text-center">Sesi</TableHead>
               <TableHead>Tanggal</TableHead>
               <TableHead>Jam</TableHead>
               <TableHead>Ruang</TableHead>
               <TableHead>Pertemuan</TableHead>
               <TableHead>Dosen</TableHead>
               <TableHead className="text-center">Status</TableHead>
            </TableRow>
         </TableHeader>
         <TableBody>
            {pertemuan.map((item) => (
               <TableRow key={item.id} className={cn(item.termasuk_ujian && "bg-primary/5")}>
                  <TableCell className="text-center">{item.sesi}</TableCell>
                  <TableCell>
                     {item.nama_hari}, {formatTanggal(item.tanggal)}
                  </TableCell>
                  <TableCell>{formatJam(item.jam_mulai, item.jam_selesai)}</TableCell>
                  <TableCell>{formatRuang(item.ruang)}</TableCell>
                  <TableCell>{item.jenis_pertemuan}</TableCell>
                  <TableCell>{item.dosen ?? "-"}</TableCell>
                  <TableCell className="text-center">
                     <StatusJadwalBadge status={item.status_jadwal} />
                  </TableCell>
               </TableRow>
            ))}
         </TableBody>
      </Table>
   );
}

function KartuKelas({ kelas }: { kelas: Kelas }) {
   const [open, setOpen] = useState(false);

   const { jadwal_rutin, matakuliah, pertemuan, progres } = kelas;
   const persen = progres.total > 0 ? Math.min(100, Math.round((progres.selesai / progres.total) * 100)) : 0;
   const dosen = kelas.dosen
      .filter((item) => item.nama_dosen_pengajar)
      .map((item) => (item.status === "PENGGANTI" ? `${item.nama_dosen_pengajar} (pengganti)` : item.nama_dosen_pengajar));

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
                  {dosen.join(", ") || "-"}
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
