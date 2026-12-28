import { TableCell, TableRow } from "@/components/ui/table";
import type { KrsDetail } from "@/lib/types/krs_detail";

export default function TableFooter({ data }: { data: KrsDetail[] }) {
   const totalSKS = data.reduce((total, item) => {
      return total + (item.kelas_kuliah?.matakuliah?.sks ?? 0);
   }, 0);

   const totalBobot = data.reduce((total, item) => {
      return total + (item.nilai_bobot ?? 0);
   }, 0);

   return (
      <>
         <TableRow>
            <TableCell colSpan={3} className="font-medium h-8 p-2 whitespace-normal wrap-break-words">
               Total SKS
            </TableCell>
            <TableCell className="text-center font-medium h-8 p-2 whitespace-normal wrap-break-words">{totalSKS}</TableCell>
            <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words" colSpan={2} />
            <TableCell className="text-center font-medium h-8 p-2 whitespace-normal wrap-break-words">{totalBobot.toFixed(2)}</TableCell>
            <TableCell colSpan={2} className="font-medium h-8 p-2 whitespace-normal wrap-break-words" />
         </TableRow>
         <TableRow>
            <TableCell colSpan={3} className="font-medium h-8 p-2 whitespace-normal wrap-break-words">
               Indeks Prestasi Semester
            </TableCell>
            <TableCell className="text-center font-medium h-8 p-2 whitespace-normal wrap-break-words">
               {totalBobot > 0 ? (totalBobot / totalSKS).toFixed(2) : 0}
            </TableCell>
            <TableCell colSpan={5} className="font-medium h-8 p-2 whitespace-normal wrap-break-words" />
         </TableRow>
      </>
   );
}
