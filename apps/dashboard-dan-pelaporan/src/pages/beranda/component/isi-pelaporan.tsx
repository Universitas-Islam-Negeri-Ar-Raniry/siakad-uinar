import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatAngka, formatPersen, formatTanggalPanjang } from "../utils";
import CatatanPenting from "./catatan-penting";
import DialogDetail from "./dialog-detail";
import LabelPersen from "./label-persen";
import type { Pelaporan } from "./pelaporan-contoh";

export default function IsiPelaporan({ data }: Readonly<{ data: Pelaporan }>) {
   const total = data.per_data.reduce((jumlah, item) => jumlah + item.total, 0);
   const tersinkron = data.per_data.reduce((jumlah, item) => jumlah + item.tersinkron, 0);

   if (total === 0) {
      return <p className="text-muted-foreground text-sm">Data pelaporan PDDikti tidak ada. Silakan periksa data di Profeeder.</p>;
   }

   const persen = (tersinkron / total) * 100;
   const rincian = [
      { nama: "Sudah tersinkron", jumlah: tersinkron, warna: "bg-kategori-1" },
      { nama: "Belum tersinkron", jumlah: total - tersinkron, warna: "bg-muted-foreground/30" },
   ];

   return (
      <div className="flex flex-1 flex-col gap-4">
         <Badge variant="outline">Data contoh</Badge>
         <div className="flex flex-1 flex-col items-center gap-6 sm:flex-row">
            <div className="relative size-40 shrink-0">
               <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden="true">
                  <circle cx="50" cy="50" r="42" fill="none" strokeWidth="14" className="stroke-muted-foreground/30" />
                  {tersinkron > 0 && (
                     <circle
                        cx="50"
                        cy="50"
                        r="42"
                        fill="none"
                        pathLength={100}
                        strokeWidth="14"
                        strokeDasharray={`${persen} 100`}
                        className="stroke-kategori-1"
                     />
                  )}
               </svg>
               <span className="absolute inset-0 flex items-center justify-center text-2xl font-semibold tabular-nums">
                  {formatPersen(tersinkron, total)}
               </span>
            </div>
            <ul className="flex w-full min-w-0 flex-1 flex-col gap-2 text-sm">
               {rincian.map(({ nama, jumlah, warna }) => (
                  <li key={nama} className="flex items-center gap-2">
                     <span className={`size-2.5 shrink-0 rounded-sm ${warna}`} aria-hidden="true" />
                     <span className="min-w-0 flex-1">{nama}</span>
                     <span className="font-medium tabular-nums">{formatAngka(jumlah)}</span>
                  </li>
               ))}
               <li className="flex items-center justify-between gap-2 border-t pt-2">
                  <span>Total data di SIAKAD</span>
                  <span className="font-medium tabular-nums">{formatAngka(total)}</span>
               </li>
            </ul>
         </div>
         <CatatanPenting>
            Segera selesaikan pelaporan sebelum {formatTanggalPanjang(data.batas)} agar Perguruan Tinggi Anda tidak terkena sanksi oleh
            PDDikti.
         </CatatanPenting>
         <div className="flex justify-end border-t pt-3">
            <DialogDetail
               judul="Pelaporan PDDikti"
               ringkasan={`Data contoh: ${formatAngka(tersinkron)} dari ${formatAngka(total)} data sudah tersinkron ke PDDikti.`}
               catatan="Angka ini hanya contoh dan tidak mengikuti filter. Data sebenarnya tampil setelah fasilitas pelaporan PDDikti dibuat."
            >
               <Table className="max-sm:[&_:is(th,td)]:px-1.5 max-sm:[&_th]:whitespace-normal">
                  <TableHeader>
                     <TableRow>
                        <TableHead>Jenis data</TableHead>
                        <TableHead className="text-right">Tersinkron</TableHead>
                        <TableHead className="text-right">Belum</TableHead>
                        <TableHead className="text-right">Persentase</TableHead>
                     </TableRow>
                  </TableHeader>
                  <TableBody>
                     {data.per_data.map((item) => (
                        <TableRow key={item.nama} className="tabular-nums">
                           <TableCell className="whitespace-normal">{item.nama}</TableCell>
                           <TableCell className="text-right">{formatAngka(item.tersinkron)}</TableCell>
                           <TableCell className="text-right">{formatAngka(item.total - item.tersinkron)}</TableCell>
                           <TableCell className="text-right">
                              <LabelPersen nilai={item.tersinkron} total={item.total} />
                           </TableCell>
                        </TableRow>
                     ))}
                  </TableBody>
               </Table>
            </DialogDetail>
         </div>
      </div>
   );
}
