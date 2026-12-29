import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { formatAngka, formatTanggal, type Dashboard } from "../utils";
import DialogDetail from "./dialog-detail";

const KONDISI = {
   kedaluwarsa: { teks: "Kedaluwarsa", warna: "bg-red-100 text-red-800 dark:bg-red-400/15 dark:text-red-300" },
   segera_berakhir: { teks: "Segera berakhir", warna: "bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300" },
   belum_diisi: { teks: "Belum diisi", warna: "bg-muted text-muted-foreground" },
   berlaku: { teks: "Berlaku", warna: "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300" },
};

export default function DetailAkreditasi({ data }: Readonly<{ data: Dashboard["akreditasi"] }>) {
   return (
      <DialogDetail
         judul="Akreditasi PT"
         ringkasan={`${formatAngka(data.total)} program studi aktif, kondisi hari ini.`}
         catatan="Segera berakhir berarti dalam 12 bulan ke depan. Tanda — berarti datanya belum diisi di SIAKAD."
         className="sm:max-w-3xl"
      >
         <Table className="max-sm:[&_:is(th,td)]:px-1.5 max-sm:[&_:is(th,td)]:whitespace-normal">
            <TableHeader>
               <TableRow>
                  <TableHead>Program studi</TableHead>
                  <TableHead>Peringkat</TableHead>
                  <TableHead>Berlaku sampai</TableHead>
                  <TableHead className="max-sm:hidden">Kondisi</TableHead>
               </TableRow>
            </TableHeader>
            <TableBody>
               {data.per_prodi.map(({ id, nama, peringkat, tanggal, kondisi }) => (
                  <TableRow key={id}>
                     <TableCell className="whitespace-normal">
                        {nama}
                        <Badge className={cn("mt-1 flex sm:hidden", KONDISI[kondisi].warna)}>{KONDISI[kondisi].teks}</Badge>
                     </TableCell>
                     <TableCell>{peringkat ?? "—"}</TableCell>
                     <TableCell className="tabular-nums">{tanggal ? formatTanggal(tanggal) : "—"}</TableCell>
                     <TableCell className="max-sm:hidden">
                        <Badge className={KONDISI[kondisi].warna}>{KONDISI[kondisi].teks}</Badge>
                     </TableCell>
                  </TableRow>
               ))}
            </TableBody>
         </Table>
      </DialogDetail>
   );
}
