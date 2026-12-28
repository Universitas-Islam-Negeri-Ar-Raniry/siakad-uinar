import { DetailSection } from "@/components/section-panel";
import { StatusJadwalBadge } from "@/components/status-jadwal-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { SelectControl } from "@/components/forms/select-control";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useGetQuery } from "@/hooks/use-get-query";
import { cn } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { CalendarDays, ChevronDown, Clock, MapPin, User } from "lucide-react";
import { useState } from "react";
import { endpoint, formatJam, formatRuang, formatTanggal, kelompokkanPerHari, type JadwalSemester, type PeriodeJadwal } from "./utils";

function DaftarPertemuan({ pertemuan }: { pertemuan: JadwalSemester["pertemuan"] }) {
   if (pertemuan.length === 0) {
      return <div className="text-muted-foreground p-3 text-sm">Belum ada pertemuan yang dijadwalkan.</div>;
   }

   return (
      <div className="overflow-x-auto">
         <Table>
            <TableHeader>
               <TableRow>
                  <TableHead className="w-16 text-center">sesi</TableHead>
                  <TableHead>tanggal</TableHead>
                  <TableHead>jam</TableHead>
                  <TableHead>ruang</TableHead>
                  <TableHead>pertemuan</TableHead>
                  <TableHead>dosen</TableHead>
                  <TableHead className="text-center">status</TableHead>
               </TableRow>
            </TableHeader>
            <TableBody>
               {pertemuan.map((item) => (
                  <TableRow key={item.id} className={cn(item.termasuk_ujian && "bg-amber-50/60")}>
                     <TableCell className="text-center">{item.sesi}</TableCell>
                     <TableCell>
                        {item.nama_hari}, {formatTanggal(item.tanggal)}
                     </TableCell>
                     <TableCell>{formatJam(item.jam_mulai, item.jam_selesai)}</TableCell>
                     <TableCell>{formatRuang(item.ruang)}</TableCell>
                     <TableCell>{item.jenis_pertemuan}</TableCell>
                     <TableCell>{item.dosen.nama_dosen_pengajar ?? "-"}</TableCell>
                     <TableCell className="text-center">
                        <StatusJadwalBadge status={item.status_jadwal ?? undefined} />
                     </TableCell>
                  </TableRow>
               ))}
            </TableBody>
         </Table>
      </div>
   );
}

function KartuKelas({ kelas }: { kelas: JadwalSemester }) {
   const [open, setOpen] = useState(false);

   const { jadwal_rutin, progres } = kelas;
   const persen = progres.total > 0 ? Math.min(100, Math.round((progres.selesai / progres.total) * 100)) : 0;
   const dosen = kelas.dosen.map((item) => item.nama_dosen_pengajar).filter(Boolean);

   return (
      <Collapsible open={open} onOpenChange={setOpen} className="rounded-lg border">
         <div className="space-y-3 p-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
               <div>
                  <div className="font-medium">{kelas.matakuliah.nama}</div>
                  <div className="text-muted-foreground text-sm">
                     {kelas.matakuliah.kode} · Kelas {kelas.nama} · {Number(kelas.matakuliah.sks)} SKS
                  </div>
               </div>
               {jadwal_rutin && (
                  <Badge variant="outline">
                     {jadwal_rutin.nama_hari} · {jadwal_rutin.jumlah_pertemuan}x pertemuan
                  </Badge>
               )}
            </div>
            <div className="text-muted-foreground grid gap-1 text-sm sm:grid-cols-3">
               <span className="flex items-center gap-1.5">
                  <Clock className="size-4 shrink-0" />
                  {jadwal_rutin ? formatJam(jadwal_rutin.jam_mulai, jadwal_rutin.jam_selesai) : "Belum terjadwal"}
               </span>
               <span className="flex items-center gap-1.5">
                  <MapPin className="size-4 shrink-0" />
                  {jadwal_rutin ? formatRuang(jadwal_rutin.ruang) : "-"}
               </span>
               <span className="flex items-center gap-1.5">
                  <User className="size-4 shrink-0" />
                  {dosen.length > 0 ? dosen.join(", ") : "-"}
               </span>
            </div>
            <div className="space-y-1">
               <div className="text-muted-foreground flex justify-between text-xs">
                  <span>Progres perkuliahan</span>
                  <span className="tabular-nums">
                     {progres.selesai}/{progres.total} pertemuan
                  </span>
               </div>
               <div className="bg-muted h-2 overflow-hidden rounded-full">
                  <div className="bg-primary h-full rounded-full transition-all" style={{ width: `${persen}%` }} />
               </div>
            </div>
            <CollapsibleTrigger asChild>
               <Button variant="ghost" size="sm" className="w-full">
                  {open ? "Sembunyikan" : "Lihat"} semua pertemuan ({kelas.pertemuan.length})
                  <ChevronDown className={cn("transition-transform", open && "rotate-180")} />
               </Button>
            </CollapsibleTrigger>
         </div>
         <CollapsibleContent className="border-t">
            <DaftarPertemuan pertemuan={kelas.pertemuan} />
         </CollapsibleContent>
      </Collapsible>
   );
}

export default function Index() {
   const [idPeriode, setIdPeriode] = useState<string>("");

   const { results: periode, isLoading: isLoadingPeriode } = useGetQuery<PeriodeJadwal>({
      endpoint: `${endpoint}/options`,
      usePagination: false,
   });

   const defaultPeriode = periode.find((item) => item.status === "AKTIF") ?? periode[0];
   const selectedPeriode = idPeriode || (defaultPeriode ? String(defaultPeriode.id_periode) : "");

   const { results, isLoading } = useGetQuery<JadwalSemester>({
      endpoint,
      params: { id_periode: selectedPeriode },
      usePagination: false,
      enabled: !!selectedPeriode,
   });

   const totalSks = results.reduce((total, item) => total + Number(item.matakuliah.sks || 0), 0);
   const hari = kelompokkanPerHari(results);

   return (
      <Skeleton loading={isLoadingPeriode || (!!selectedPeriode && isLoading)} name="jadwal_semester">
         <Card>
            <CardHeader>
               <CardTitle>Jadwal Semester</CardTitle>
               <CardDescription>
                  Menampilkan jadwal rutin dan seluruh pertemuan dari mata kuliah yang Anda ambil pada setiap periode.
               </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
               {periode.length > 0 ? (
                  <>
                     <div className="flex flex-wrap items-center justify-between gap-3">
                        <SelectControl
                           className="sm:w-64"
                           aria-label="Periode"
                           placeholder="Pilih periode"
                           value={selectedPeriode}
                           onChange={setIdPeriode}
                           options={periode.map((item) => ({
                              value: String(item.id_periode),
                              label: item.status === "AKTIF" ? `${item.nama} (aktif)` : item.nama,
                           }))}
                        />
                        {results.length > 0 && (
                           <div className="text-muted-foreground text-sm">
                              {results.length} mata kuliah · {totalSks} SKS
                           </div>
                        )}
                     </div>
                     {hari.length > 0
                        ? hari.map(({ judul, kelas }) => (
                             <DetailSection key={judul} icon={CalendarDays} title={judul} description={`${kelas.length} kelas.`}>
                                {kelas.map((item) => (
                                   <KartuKelas key={item.id} kelas={item} />
                                ))}
                             </DetailSection>
                          ))
                        : !isLoading && (
                             <div className="text-muted-foreground rounded-lg border border-dashed p-3 text-sm">
                                Tidak ada mata kuliah yang diambil pada periode ini.
                             </div>
                          )}
                  </>
               ) : (
                  !isLoadingPeriode && (
                     <Empty className="border border-dashed">
                        <EmptyHeader>
                           <EmptyTitle>Jadwal semester belum tersedia</EmptyTitle>
                           <EmptyDescription>Jadwal akan muncul setelah Anda mengisi kartu rencana studi.</EmptyDescription>
                        </EmptyHeader>
                     </Empty>
                  )
               )}
            </CardContent>
         </Card>
      </Skeleton>
   );
}
