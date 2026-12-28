import { TableCell, TableRow } from "@/components/ui/table";
import type { IyaTidak } from "@/lib/types/iya_tidak";

export default function TableFooter({
   data,
}: {
   data: {
      nilai_huruf: string;
      nilai_indeks: number;
      nilai_bobot: number;
      kode: string;
      nama: string;
      sks: number;
      semester: number;
      transkrip: IyaTidak;
   }[];
}) {
   const totalSKS = data.reduce((total, item) => {
      return total + (item?.sks ?? 0);
   }, 0);

   const totalBobot = data.reduce((total, item) => {
      return total + (item.nilai_bobot ?? 0);
   }, 0);

   return (
      <>
         <TableRow>
            <TableCell colSpan={4} className="font-medium h-8 p-2 whitespace-normal wrap-break-words">
               Total
            </TableCell>
            <TableCell className="text-center font-medium h-8 p-2 whitespace-normal wrap-break-words">{totalSKS}</TableCell>
            <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words" colSpan={2} />
            <TableCell className="text-center font-medium h-8 p-2 whitespace-normal wrap-break-words">{totalBobot.toFixed(2)}</TableCell>
         </TableRow>
         <TableRow>
            <TableCell colSpan={7} className="font-medium h-8 p-2 whitespace-normal wrap-break-words">
               Indeks Prestasi Kumulatif
            </TableCell>
            <TableCell className="text-center font-medium h-8 p-2 whitespace-normal wrap-break-words">
               {totalBobot > 0 ? (totalBobot / totalSKS).toFixed(2) : 0}
            </TableCell>
         </TableRow>
      </>
   );
}
