import { formatAngka, formatTanggal, levelPerguruanTinggi, susunTingkatAkreditasi, type Dashboard } from "../utils";
import CatatanPenting from "./catatan-penting";
import DetailAkreditasi from "./detail-akreditasi";
import Sinyal from "./sinyal";

const WARNA = ["bg-red-500", "bg-amber-500", "bg-kategori-1", "bg-emerald-500"];

export default function IsiAkreditasi({ data }: Readonly<{ data: Dashboard["akreditasi"] }>) {
   const { perguruan_tinggi: pt } = data;
   const levelPt = levelPerguruanTinggi(pt, new Date().toLocaleDateString("en-CA"));
   const lewat = levelPt === 0 && Boolean(pt?.peringkat);

   return (
      <div className="flex flex-1 flex-col gap-4">
         <div className="flex items-center gap-4">
            <Sinyal level={levelPt} warna={WARNA[levelPt]} className="h-12 w-14 gap-1" />
            <div className="flex min-w-0 flex-col gap-0.5">
               <span className="text-2xl font-semibold">{pt?.peringkat ?? "Belum diisi"}</span>
               {pt?.tanggal_berakhir && (
                  <span className="text-muted-foreground text-xs">
                     Perguruan tinggi, {lewat ? "kedaluwarsa sejak" : "berlaku sampai"} {formatTanggal(pt.tanggal_berakhir)}
                  </span>
               )}
            </div>
         </div>
         <div className="flex flex-1 flex-col gap-2 border-t pt-4 text-sm">
            <h3 className="font-medium">Akreditasi Program Studi</h3>
            <ul className="flex flex-col gap-2">
               {susunTingkatAkreditasi(data).map(({ nama, jumlah, level }) => (
                  <li key={nama} className="flex items-center gap-3">
                     <Sinyal level={level} warna={WARNA[level]} />
                     <span className="min-w-0 flex-1">{nama}</span>
                     <span className="tabular-nums">
                        <span className="font-medium">{formatAngka(jumlah)}</span> <span className="text-muted-foreground">Prodi</span>
                     </span>
                  </li>
               ))}
               <li className="flex items-center justify-between gap-3 border-t pt-2 font-medium">
                  <span>Jumlah</span>
                  <span className="tabular-nums">{formatAngka(data.total)} Prodi</span>
               </li>
            </ul>
         </div>
         {data.segera_berakhir.length > 0 && (
            <CatatanPenting>
               {formatAngka(data.segera_berakhir.length)} Program Studi akan berakhir akreditasinya dalam 12 bulan.
            </CatatanPenting>
         )}
         {data.total > 0 && (
            <div className="flex justify-end border-t pt-3">
               <DetailAkreditasi data={data} levelPt={levelPt} />
            </div>
         )}
      </div>
   );
}
