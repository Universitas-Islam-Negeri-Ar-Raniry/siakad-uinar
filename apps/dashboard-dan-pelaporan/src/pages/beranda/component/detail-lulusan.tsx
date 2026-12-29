import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatAngka, formatTahun, formatDesimal, type Dashboard } from "../utils";
import DialogDetail from "./dialog-detail";

export default function DetailLulusan({ data }: Readonly<{ data: Dashboard["lulusan_tahunan"] }>) {
   const total = data.jenjang.reduce((jumlah, { tahun_ini }) => jumlah + (tahun_ini?.jumlah ?? 0), 0);

   return (
      <DialogDetail
         judul="Lulusan"
         ringkasan={`${formatAngka(total)} mahasiswa lulus pada tahun akademik ${data.tahun}.`}
         catatan="Angka dalam kurung adalah tahun akademik lalu. IPK kosong atau nol tidak ikut dirata-rata. Data waktu tunggu dan kesesuaian bidang kerja belum tersedia di SIAKAD."
      >
         <Table className="max-sm:[&_:is(th,td)]:px-1.5 max-sm:[&_:is(th,td)]:whitespace-normal">
            <TableHeader>
               <TableRow>
                  <TableHead>Jenjang</TableHead>
                  <TableHead className="text-right">Lulusan</TableHead>
                  <TableHead className="text-right">Rerata IPK</TableHead>
                  <TableHead className="text-right">Masa studi (tahun)</TableHead>
               </TableRow>
            </TableHeader>
            <TableBody>
               {data.jenjang.map(({ jenjang, nama, tahun_ini: ini, tahun_lalu: lalu }) => (
                  <TableRow key={jenjang} className="tabular-nums">
                     <TableCell>
                        {jenjang} - {nama}
                     </TableCell>
                     {[
                        [formatAngka(ini?.jumlah ?? 0), formatAngka(lalu?.jumlah ?? 0)],
                        [formatDesimal(ini?.rerata_ipk ?? null), formatDesimal(lalu?.rerata_ipk ?? null)],
                        [formatTahun(ini?.rerata_masa_studi ?? null), formatTahun(lalu?.rerata_masa_studi ?? null)],
                     ].map(([sekarang, sebelumnya], i) => (
                        <TableCell key={i} className="text-right">
                           {sekarang} <span className="text-muted-foreground">({sebelumnya})</span>
                        </TableCell>
                     ))}
                  </TableRow>
               ))}
            </TableBody>
         </Table>
      </DialogDetail>
   );
}
