import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatAngka, formatDesimal, formatPersen, type Dashboard } from "../utils";
import Kartu from "./kartu";

type Props = { data: Dashboard["lulusan"]; periode: string };

export default function KartuLulusan({ data, periode }: Readonly<Props>) {
   if (data.jumlah === 0) {
      return (
         <Kartu judul="Lulusan">
            <p className="text-muted-foreground text-sm">Belum ada lulusan pada periode {periode}.</p>
         </Kartu>
      );
   }

   return (
      <Kartu judul="Lulusan" keterangan={`${formatAngka(data.jumlah)} mahasiswa lulus pada ${periode}`}>
         <Table className="max-sm:[&_:is(th,td)]:px-1.5 max-sm:[&_:is(th,td):first-child]:pl-0 max-sm:[&_:is(th,td):last-child]:pr-0 max-sm:[&_th]:whitespace-normal">
            <TableHeader>
               <TableRow>
                  <TableHead>Jenjang</TableHead>
                  <TableHead className="text-right">Lulusan</TableHead>
                  <TableHead className="text-right">IPK</TableHead>
                  <TableHead className="text-right">Masa studi</TableHead>
                  <TableHead className="text-right">Tepat waktu</TableHead>
               </TableRow>
            </TableHeader>
            <TableBody>
               {data.per_jenjang.map((baris) => (
                  <TableRow key={baris.jenjang} className="tabular-nums">
                     <TableCell className="font-medium">{baris.jenjang}</TableCell>
                     <TableCell className="text-right">{formatAngka(baris.jumlah)}</TableCell>
                     <TableCell className="text-right">{formatDesimal(baris.rerata_ipk)}</TableCell>
                     <TableCell className="text-right">
                        {formatDesimal(baris.rerata_masa_studi, 1)}
                        <span className="text-muted-foreground"> / {formatAngka(baris.batas_masa_studi)}</span>
                     </TableCell>
                     <TableCell className="text-right">{formatPersen(baris.tepat_waktu, baris.terhitung)}</TableCell>
                  </TableRow>
               ))}
            </TableBody>
         </Table>
         <p className="text-muted-foreground text-xs">
            IPK dan masa studi adalah rerata. Masa studi ditulis dalam semester dibanding batas jenjangnya; tepat waktu berarti tidak
            melewati batas itu.
         </p>
      </Kartu>
   );
}
