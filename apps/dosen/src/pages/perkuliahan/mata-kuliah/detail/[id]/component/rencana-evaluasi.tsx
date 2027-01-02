import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { FieldLegend, FieldSet } from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Fragment, type ReactNode } from "react";
import type { TabProps } from "../types";
import { jumlahkan } from "../utils";
import { Ringkasan } from "./ringkasan";

type BagianProps = {
   judul: string;
   kolom: string[];
   /** Ditampilkan selebar tabel bila belum ada baris. */
   pesanKosong: string;
   keterangan: string;
   kosong: boolean;
   children: ReactNode;
};

// DataTable tidak mendukung sel yang digabung ke bawah, jadi tabelnya disusun langsung dengan gaya yang sama.
function Bagian({ judul, kolom, pesanKosong, keterangan, kosong, children }: BagianProps) {
   return (
      // min-w-0: fieldset tidak menyempit di bawah lebar tabel, sehingga tabel terpotong di HP.
      <FieldSet className="min-w-0 gap-4">
         <FieldLegend>{judul}</FieldLegend>
         <Separator />
         <div className="overflow-hidden rounded-md border">
            <Table className="border-collapse [&_td]:border [&_td]:p-2 [&_td]:font-medium [&_td]:whitespace-normal [&_th]:border">
               <TableHeader>
                  <TableRow className="bg-muted/30 tracking-wider uppercase">
                     {kolom.map((nama) => (
                        <TableHead key={nama} className="h-8 whitespace-normal">
                           {nama}
                        </TableHead>
                     ))}
                  </TableRow>
               </TableHeader>
               <TableBody>
                  {kosong ? (
                     <TableRow>
                        <TableCell colSpan={kolom.length} className="h-24 text-center text-muted-foreground">
                           {pesanKosong}
                        </TableCell>
                     </TableRow>
                  ) : (
                     children
                  )}
               </TableBody>
            </Table>
         </div>
         <Alert role="note">
            <AlertTitle>Keterangan</AlertTitle>
            <AlertDescription>{keterangan}</AlertDescription>
         </Alert>
      </FieldSet>
   );
}

export function RencanaEvaluasi({ matakuliah }: TabProps) {
   const { rencana_evaluasi, pelaporan_evaluasi, periode } = matakuliah;
   const kosong = rencana_evaluasi.length === 0;
   const total = jumlahkan(rencana_evaluasi.map((item) => item.bobot));

   return (
      <div className="space-y-6">
         <Ringkasan matakuliah={matakuliah} />
         <Bagian
            judul="Komponen Evaluasi"
            kolom={["No.", "Metode Evaluasi", "Jenis Evaluasi", "Bobot Evaluasi", "Syarat Lulus"]}
            kosong={kosong}
            pesanKosong={`Belum ada komponen evaluasi untuk periode ${periode}.`}
            keterangan={`Komponen evaluasi diatur melalui modul Akademik.${kosong ? "" : ` Total bobotnya ${total}%.`}`}
         >
            {rencana_evaluasi.map((item, index) => (
               <TableRow key={item.id}>
                  <TableCell className="w-12 text-center">{index + 1}</TableCell>
                  <TableCell className="min-w-48">
                     <div>{item.unsur_nilai}</div>
                     {item.metode && <div className="text-muted-foreground">{item.metode}</div>}
                  </TableCell>
                  <TableCell className="min-w-32">{item.jenis ?? "-"}</TableCell>
                  <TableCell className="text-center">{item.bobot}%</TableCell>
                  <TableCell className="min-w-32">{item.syarat_lulus ?? "-"}</TableCell>
               </TableRow>
            ))}
         </Bagian>
         <Bagian
            judul="Pelaporan Metode Evaluasi"
            kolom={["No.", "Basis Evaluasi", "Komponen Evaluasi", "Bobot Evaluasi", "Deskripsi", "Deskripsi (Inggris)"]}
            kosong={kosong}
            pesanKosong={`Belum ada metode evaluasi yang dapat dilaporkan untuk periode ${periode}.`}
            keterangan="Disusun dari komponen evaluasi di atas. Bobot dengan basis dan metode yang sama dijumlahkan."
         >
            {pelaporan_evaluasi.map(({ basis, komponen }, index) => (
               <Fragment key={basis}>
                  {komponen.map(({ nama, bobot }, baris) => (
                     <TableRow key={nama}>
                        {baris === 0 && (
                           <>
                              <TableCell rowSpan={komponen.length} className="w-12 text-center">
                                 {index + 1}
                              </TableCell>
                              <TableCell rowSpan={komponen.length} className="min-w-32">
                                 {basis ?? "-"}
                              </TableCell>
                           </>
                        )}
                        <TableCell className="min-w-44">{nama ?? "-"}</TableCell>
                        <TableCell className="text-center">{bobot}%</TableCell>
                        {/* Deskripsi evaluasi belum disimpan di SIAKAD, jadi selalu kosong. */}
                        <TableCell className="text-center">-</TableCell>
                        <TableCell className="text-center">-</TableCell>
                     </TableRow>
                  ))}
               </Fragment>
            ))}
         </Bagian>
      </div>
   );
}
