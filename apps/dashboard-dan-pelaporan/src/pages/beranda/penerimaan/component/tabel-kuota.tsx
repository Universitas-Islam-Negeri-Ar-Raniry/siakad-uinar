import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { useState } from "react";
import BarisTooltip from "../../component/baris-tooltip";
import KepalaUrut, { type Urutan } from "../../component/kepala-urut";
import { formatAngka, urutkan } from "../../utils";
import { STATUS_KUOTA, statusKuota, type KuotaProdi, type StatusKuota } from "../utils";

const WARNA: Record<StatusKuota, string> = {
   belum_ada: "bg-pink-100 text-pink-800 dark:bg-pink-400/15 dark:text-pink-300",
   memenuhi: "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300",
   kurang: "bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300",
   melebihi: "bg-blue-100 text-blue-800 dark:bg-blue-400/15 dark:text-blue-300",
};
const LABEL = new Map<StatusKuota, string>(STATUS_KUOTA.map(({ kunci, label }) => [kunci, label]));

/** Baris yang terlihat tanpa menggulir; sisanya tidak ikut direkam sebagai skeleton. */
const BARIS_TERLIHAT = 8;

function rincian({ kuota, daftar_ulang }: KuotaProdi) {
   const daftarUlang = `${formatAngka(daftar_ulang)} daftar ulang`;
   if (kuota === null) return `${daftarUlang}, kuota belum diatur`;
   const sisa = kuota - daftar_ulang;
   const selisih = sisa === 0 ? "kuota terisi penuh" : sisa > 0 ? `sisa ${formatAngka(sisa)} kursi` : `lebih ${formatAngka(-sisa)} orang`;
   return `${daftarUlang} dari kuota ${formatAngka(kuota)}, ${selisih}`;
}

export default function TabelKuota({ data }: Readonly<{ data: KuotaProdi[] }>) {
   const [urutan, setUrutan] = useState<Urutan>({ kunci: "daftar_ulang", arah: "turun" });

   if (data.length === 0) return <p className="text-muted-foreground">Belum ada program studi yang dibuka pada periode ini.</p>;

   const ambil = (prodi: KuotaProdi) => {
      if (urutan.kunci === "nama") return prodi.nama;
      if (urutan.kunci === "status") return LABEL.get(statusKuota(prodi)) ?? null;
      return urutan.kunci === "kuota" ? prodi.kuota : prodi.daftar_ulang;
   };

   return (
      <div
         role="region"
         aria-label="Tabel kuota program studi"
         tabIndex={0}
         className="focus-visible:ring-ring/50 rounded-lg outline-none focus-visible:ring-3 [&_[data-slot=table-container]]:max-h-100 [&_[data-slot=table-container]]:overflow-y-auto [&_[data-slot=table-container]]:rounded-lg [&_[data-slot=table-container]]:border [&_[data-slot=table-container]]:[scrollbar-width:thin]"
      >
         <Table className="border-separate border-spacing-0 [&_:is(th,td)]:border-b [&_:is(th,td):not(:last-child)]:border-r [&_tbody_tr:last-child_td]:border-b-0">
            <TableHeader className="[&_th]:bg-muted sticky top-0 z-10">
               <TableRow>
                  <TableHead className="h-10 w-12 text-center">No.</TableHead>
                  <KepalaUrut kunci="nama" judul="Program Studi" urutan={urutan} onUrutkan={setUrutan} teks />
                  <KepalaUrut
                     kunci="kuota"
                     judul="Kuota"
                     info="Jumlah kuota prodi di semua jalur pada periode ini."
                     urutan={urutan}
                     onUrutkan={setUrutan}
                  />
                  <KepalaUrut
                     kunci="daftar_ulang"
                     judul="Daftar Ulang"
                     info="Calon mahasiswa yang diterima di prodi ini dan sudah daftar ulang."
                     urutan={urutan}
                     onUrutkan={setUrutan}
                  />
                  <KepalaUrut
                     kunci="status"
                     judul="Status"
                     info="Perbandingan jumlah daftar ulang dengan kuota: belum memenuhi bila kurang, sudah memenuhi bila sama, melebihi bila lebih."
                     urutan={urutan}
                     onUrutkan={setUrutan}
                     teks
                  />
               </TableRow>
            </TableHeader>
            <TableBody>
               {urutkan(data, ambil, urutan.arah).map((prodi, i) => {
                  const status = statusKuota(prodi);
                  return (
                     <BarisTooltip key={prodi.id} judul={prodi.nama} isi={rincian(prodi)} tanpaSkeleton={i >= BARIS_TERLIHAT}>
                        <TableCell className="text-center">{i + 1}</TableCell>
                        <TableCell className="min-w-44 whitespace-normal">{prodi.nama}</TableCell>
                        <TableCell className="text-right">{prodi.kuota === null ? "—" : formatAngka(prodi.kuota)}</TableCell>
                        <TableCell className="text-right">{formatAngka(prodi.daftar_ulang)}</TableCell>
                        <TableCell>
                           <Badge className={cn(WARNA[status])}>{LABEL.get(status)}</Badge>
                        </TableCell>
                     </BarisTooltip>
                  );
               })}
            </TableBody>
         </Table>
      </div>
   );
}
