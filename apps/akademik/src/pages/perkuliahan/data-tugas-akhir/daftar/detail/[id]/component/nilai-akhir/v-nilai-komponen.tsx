import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { TugasAkhir } from "@/lib/types/tugas_akhir";
import { enumToLabel, formatNumber } from "@/lib/utils";

export default function ViewNilaiKomponen({ content }: { content: TugasAkhir }) {
   const komponen = content.aturan_tugas_akhir.komponen_komposisi_nilai_ta ?? [];
   const nilaiKomponen = content.nilai_komponen_ta ?? [];
   const nilaiTotal = nilaiKomponen.reduce((sum, acc) => sum + (Number(acc.nilai_total) || 0), 0) ?? 0;

   return (
      <FieldSet className="mt-4">
         <FieldLegend>Nilai Komponen</FieldLegend>
         <FieldGroup>
            <Table className="w-full border-collapse [&_th]:border [&_td]:border">
               <TableHeader>
                  <TableRow className="h-8 font-medium text-gray-500 tracking-wider bg-muted/30 uppercase">
                     <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center">no</TableHead>
                     <TableHead className="whitespace-normal wrap-break-words align-middle h-8">Dosen</TableHead>
                     <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center">bobot</TableHead>
                     <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center">rerata nilai dosen</TableHead>
                     <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center">
                        nilai total
                        <br />
                        (Bobot x Rerata Nilai Dosen)
                     </TableHead>
                     <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center">nilai akhir</TableHead>
                  </TableRow>
               </TableHeader>
               <TableBody>
                  {komponen.map((item, idx) => {
                     return (
                        <TableRow key={item.jenis}>
                           <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">{idx + 1}</TableCell>
                           <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words">
                              {enumToLabel(item.jenis)}
                           </TableCell>
                           <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                              {formatNumber(item.persentase)}%
                           </TableCell>
                           <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                              {formatNumber(nilaiKomponen.find((e) => e.jenis === item.jenis)?.rerata) ?? 0}
                           </TableCell>
                           <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                              {formatNumber(nilaiKomponen.find((e) => e.jenis === item.jenis)?.nilai_total) ?? 0}
                           </TableCell>
                           {idx === 0 && (
                              <TableCell
                                 className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center text-4xl"
                                 rowSpan={komponen.length}
                              >
                                 {formatNumber(nilaiTotal)}
                              </TableCell>
                           )}
                        </TableRow>
                     );
                  })}
                  {/* {komponen.map((item, idx) => {
                     const { rerata, nilai_total } = hitungNilaiKomponen(item, value);

                     return (
                        <TableRow key={item.jenis}>
                           <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">{idx + 1}</TableCell>
                           <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words">
                              {enumToLabel(item.jenis)}
                           </TableCell>
                           <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                              {formatNumber(item.persentase)}%
                           </TableCell>
                           <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                              {formatNumber(rerata)}
                           </TableCell>
                           <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                              {formatNumber(nilai_total)}
                           </TableCell>
                           {idx === 0 && (
                              <TableCell
                                 className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center text-4xl"
                                 rowSpan={komponen.length}
                              >
                                 {formatNumber(nilai_akhir)}
                              </TableCell>
                           )}
                        </TableRow>
                     );
                  })} */}
               </TableBody>
            </Table>
         </FieldGroup>
      </FieldSet>
   );
}
