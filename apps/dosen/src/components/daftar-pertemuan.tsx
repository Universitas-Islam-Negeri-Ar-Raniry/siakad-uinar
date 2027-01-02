import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatJam, formatRuang, type Pertemuan } from "@/lib/jadwal";
import { formatTanggal } from "@/lib/tanggal";
import { cn } from "@/lib/utils";
import { StatusJadwalBadge } from "./status-jadwal-badge";

export function DaftarPertemuan({ pertemuan }: { pertemuan: Pertemuan[] }) {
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
