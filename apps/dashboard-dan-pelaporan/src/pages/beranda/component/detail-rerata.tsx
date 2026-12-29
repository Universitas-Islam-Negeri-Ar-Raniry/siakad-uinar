import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatAngka } from "../utils";
import DialogDetail from "./dialog-detail";
import LabelPersen from "./label-persen";

export type Rerata = {
   judul: string;
   nilai: number;
   total: number;
   perProdi: { id: string; nama: string; nilai: number; total: number }[];
   detail: { ringkasan: string; kolom: { nilai: string; sisa: string; persen: string }; catatan: string };
};

export default function DetailRerata({ judul, perProdi, detail }: Readonly<Rerata>) {
   return (
      <DialogDetail judul={judul} ringkasan={detail.ringkasan} catatan={detail.catatan}>
         <Table className="max-sm:[&_:is(th,td)]:px-1.5 max-sm:[&_th]:whitespace-normal">
            <TableHeader>
               <TableRow>
                  <TableHead>Program studi</TableHead>
                  <TableHead className="text-right">{detail.kolom.nilai}</TableHead>
                  <TableHead className="text-right">{detail.kolom.sisa}</TableHead>
                  <TableHead className="text-right">{detail.kolom.persen}</TableHead>
               </TableRow>
            </TableHeader>
            <TableBody>
               {perProdi.map((prodi) => (
                  <TableRow key={prodi.id} className="tabular-nums">
                     <TableCell className="whitespace-normal">{prodi.nama}</TableCell>
                     <TableCell className="text-right">{formatAngka(prodi.nilai)}</TableCell>
                     <TableCell className="text-right">{formatAngka(prodi.total - prodi.nilai)}</TableCell>
                     <TableCell className="text-right">
                        <LabelPersen nilai={prodi.nilai} total={prodi.total} />
                     </TableCell>
                  </TableRow>
               ))}
            </TableBody>
         </Table>
      </DialogDetail>
   );
}
