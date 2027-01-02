import { Fragment } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DetailItem, DetailList } from "@/lib/detail";
import type { Kelas } from "../types";
import { Ringkasan } from "./ringkasan";

export function RekapKuesioner({ kelas }: { kelas: Kelas }) {
   const { pilihan, kategori } = kelas.kuesioner;
   const dosen = kelas.dosen.map((item) => item.nama_dosen_pengajar).filter(Boolean);

   return (
      <div className="space-y-4">
         <Ringkasan kelas={kelas} />
         <div className="row gap-y-1">
            <DetailList col="6">
               <DetailItem label="Dosen Pengajar" value={dosen.join(", ")} />
            </DetailList>
            <DetailList col="6">
               <DetailItem label="Jenis Kuesioner" />
            </DetailList>
         </div>
         <Alert role="note">
            <AlertDescription>
               Jawaban kuesioner mahasiswa belum disimpan di SIAKAD, jadi jumlah responden dan jawabannya belum dapat ditampilkan.
            </AlertDescription>
         </Alert>
         <div className="space-y-2">
            <div className="text-sm font-medium">Jumlah Responden : - / {kelas.peserta.length}</div>
            {/* DataTable tidak mendukung sel yang digabung ke samping, jadi tabelnya disusun langsung dengan gaya yang sama. */}
            <div className="overflow-hidden rounded-md border">
               <Table className="border-collapse [&_td]:border [&_td]:p-2 [&_td]:font-medium [&_td]:whitespace-normal [&_th]:border">
                  <TableHeader>
                     <TableRow className="border-b-2 bg-muted uppercase">
                        {/* Spasi tanpa lebar membuat judul panjang hanya terpotong setelah garis miring. */}
                        {["No", "Pertanyaan", ...pilihan.map((item) => `${item.jawaban.replaceAll("/", "/\u200b")} (${item.nilai})`)].map((judul) => (
                           <TableHead key={judul} className="px-2 py-1 text-center whitespace-normal">
                              {judul}
                           </TableHead>
                        ))}
                     </TableRow>
                  </TableHeader>
                  <TableBody>
                     {kategori.length === 0 && (
                        <TableRow>
                           <TableCell colSpan={pilihan.length + 2} className="text-center text-muted-foreground">
                              Data kosong
                           </TableCell>
                        </TableRow>
                     )}
                     {kategori.map(({ nama, pertanyaan }, index) => (
                        <Fragment key={nama}>
                           <TableRow className="bg-muted/60">
                              <TableCell>{String.fromCharCode(65 + index)}</TableCell>
                              <TableCell colSpan={pilihan.length + 1}>{nama}</TableCell>
                           </TableRow>
                           {pertanyaan.map((item, nomor) => (
                              <TableRow key={item.id}>
                                 <TableCell>{nomor + 1}</TableCell>
                                 <TableCell className="min-w-56">{item.pertanyaan}</TableCell>
                                 {pilihan.map(({ id }) => (
                                    <TableCell key={id} className="min-w-24 text-center">
                                       -
                                    </TableCell>
                                 ))}
                              </TableRow>
                           ))}
                        </Fragment>
                     ))}
                  </TableBody>
               </Table>
            </div>
         </div>
      </div>
   );
}
