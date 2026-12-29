import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatAngka, formatDesimal, ringkasPeriode, totalCalon, type Dashboard } from "../utils";
import DialogDetail from "./dialog-detail";
import Perubahan from "./perubahan";

type Props = {
   data: Dashboard["penerimaan"];
   periode: string;
   tahap: { kunci: string; label: string; jumlah: number; lalu: number }[];
};

export default function DetailPenerimaan({ data, periode, tahap }: Readonly<Props>) {
   const { pembanding, per_prodi } = data;
   const adaPembanding = pembanding !== null && totalCalon(pembanding) > 0;
   const total = totalCalon(data);

   return (
      <DialogDetail
         judul="Penerimaan Mahasiswa Baru"
         ringkasan={`${formatAngka(total)} calon mahasiswa (peminat + pendaftar) pada periode ${periode}.`}
         catatan="Persentase dihitung terhadap total calon mahasiswa. Jumlah per prodi dihitung dari pilihan pertama, sudah atau belum membayar formulir; akun yang belum memilih prodi tidak termasuk."
      >
         <div className="flex flex-col gap-6">
            <Table className="max-sm:[&_:is(th,td)]:px-1.5 max-sm:[&_:is(th,td)]:whitespace-normal">
               <TableHeader>
                  <TableRow>
                     <TableHead>Tahap</TableHead>
                     {adaPembanding && <TableHead className="text-right">{ringkasPeriode(pembanding.nama)}</TableHead>}
                     <TableHead className="text-right">{ringkasPeriode(periode)}</TableHead>
                     {adaPembanding && <TableHead className="text-right">Perubahan</TableHead>}
                     <TableHead className="text-right max-sm:hidden">Persentase</TableHead>
                  </TableRow>
               </TableHeader>
               <TableBody>
                  {tahap.map(({ kunci, label, jumlah, lalu }) => (
                     <TableRow key={kunci} className="tabular-nums">
                        <TableCell>{label}</TableCell>
                        {adaPembanding && <TableCell className="text-right">{formatAngka(lalu)}</TableCell>}
                        <TableCell className="text-right">{formatAngka(jumlah)}</TableCell>
                        {adaPembanding && (
                           <TableCell className="text-right">
                              <Perubahan nilai={jumlah} lalu={lalu} />
                           </TableCell>
                        )}
                        <TableCell className="text-right max-sm:hidden">{formatDesimal((jumlah / total) * 100)}%</TableCell>
                     </TableRow>
                  ))}
               </TableBody>
            </Table>
            {per_prodi.length > 0 && (
               <Table className="max-sm:[&_:is(th,td)]:px-1.5">
                  <TableHeader>
                     <TableRow>
                        <TableHead>Program studi</TableHead>
                        <TableHead className="text-right">Calon mahasiswa</TableHead>
                     </TableRow>
                  </TableHeader>
                  <TableBody>
                     {per_prodi.map((prodi) => (
                        <TableRow key={prodi.id} className="tabular-nums">
                           <TableCell className="whitespace-normal">{prodi.nama}</TableCell>
                           <TableCell className="text-right">{formatAngka(prodi.jumlah)}</TableCell>
                        </TableRow>
                     ))}
                  </TableBody>
               </Table>
            )}
         </div>
      </DialogDetail>
   );
}
