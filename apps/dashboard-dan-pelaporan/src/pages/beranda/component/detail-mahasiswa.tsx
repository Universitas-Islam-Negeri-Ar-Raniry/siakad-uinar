import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatAngka, urutkanStatus, type Dashboard } from "../utils";
import DialogDetail from "./dialog-detail";

type Props = { data: Dashboard["mahasiswa"]; periode: string };

export default function DetailMahasiswa({ data, periode }: Readonly<Props>) {
   const status = urutkanStatus(data.status);

   return (
      <DialogDetail
         judul="Mahasiswa"
         ringkasan={`${periode}: ${formatAngka(data.total)} mahasiswa menurut status semester.`}
         catatan="Diurutkan dari program studi dengan mahasiswa terbanyak."
         className="sm:max-w-4xl"
      >
         <Table>
            <TableHeader>
               <TableRow>
                  <TableHead className="bg-popover sticky left-0">Program studi</TableHead>
                  {status.map(({ id, nama }) => (
                     <TableHead key={id} className="text-right">
                        {nama}
                     </TableHead>
                  ))}
                  <TableHead className="text-right">Total</TableHead>
               </TableRow>
            </TableHeader>
            <TableBody>
               {data.per_prodi.map((prodi) => (
                  <TableRow key={prodi.id} className="tabular-nums">
                     <TableCell className="bg-popover sticky left-0 min-w-36 whitespace-normal">{prodi.nama}</TableCell>
                     {status.map(({ id }) => (
                        <TableCell key={id} className="text-right">
                           {formatAngka(prodi.status[id] ?? 0)}
                        </TableCell>
                     ))}
                     <TableCell className="text-right font-medium">{formatAngka(prodi.total)}</TableCell>
                  </TableRow>
               ))}
            </TableBody>
         </Table>
      </DialogDetail>
   );
}
