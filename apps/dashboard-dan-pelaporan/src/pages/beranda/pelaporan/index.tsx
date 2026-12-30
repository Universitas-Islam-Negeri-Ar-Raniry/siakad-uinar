import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Lightbulb } from "lucide-react";
import DaftarPeringkat from "../component/daftar-peringkat";
import HalamanDetail from "../component/halaman-detail";
import KartuBagian from "../component/kartu-bagian";
import { endpoint, formatAngka, ringkasPeriode } from "../utils";
import Donat from "./component/donat";
import GrafikAkm from "./component/grafik-akm";
import { persenPelaporan, teksPersen, type DetailPelaporan } from "./utils";

const FEEDER_GAGAL = "AKM Neo Feeder sedang tidak bisa diambil. Muat ulang halaman beberapa saat lagi atau periksa data di Profeeder.";

const rincian = ({ siakad, feeder }: { siakad: number; feeder: number | null }) =>
   `AKM Feeder ${feeder === null ? "tidak diketahui" : formatAngka(feeder)} dari AKM Siakad ${formatAngka(siakad)}`;

function LencanaPersen({ persen }: Readonly<{ persen: number | null }>) {
   return (
      <Badge
         className={cn(
            "min-w-18 tabular-nums",
            persen === null && "bg-muted text-muted-foreground",
            persen === 0 && "bg-red-100 text-red-800 dark:bg-red-400/15 dark:text-red-300",
            persen !== null && persen > 0 && "bg-orange-100 text-orange-800 dark:bg-orange-400/15 dark:text-orange-300",
         )}
      >
         {teksPersen(persen)}
      </Badge>
   );
}

function Isi({ data }: Readonly<{ data: DetailPelaporan }>) {
   const { ringkasan, per_prodi } = data;
   const periode = ringkasPeriode(data.periode.nama);
   const persen = persenPelaporan(ringkasan);
   const kosong = <p className="text-muted-foreground">Belum ada AKM pada periode ini. Silakan periksa data di Profeeder.</p>;

   return (
      <div className="grid gap-4 xl:grid-cols-3">
         <KartuBagian
            judul="Persentase Pelaporan"
            info="Persentase dihitung berdasarkan jumlah data yang sudah tersinkronisasi ke PDDikti dibandingkan dengan total data di SIM Akademik. Nilainya di atas 100% bila data di Feeder lebih banyak. Apabila data pelaporan PDDikti tidak muncul atau tidak ada, silakan periksa data di Profeeder."
            periode={periode}
         >
            {persen === null ? (
               per_prodi.length === 0 ? (
                  kosong
               ) : (
                  <p className="text-muted-foreground">
                     {ringkasan.feeder === null
                        ? FEEDER_GAGAL
                        : "Persentase belum bisa dihitung karena belum ada AKM Siakad pada periode ini."}
                  </p>
               )
            ) : (
               <>
                  <Donat persen={persen} label="Pelaporan" rincian={rincian(ringkasan)} />
                  <DaftarPeringkat
                     judul="Persentase Pelaporan"
                     baris={per_prodi.map((prodi) => ({ ...prodi, nilai: persenPelaporan(prodi) }))}
                     arahAwal="naik"
                     tampilkan={({ nilai }) => <LencanaPersen persen={nilai} />}
                     rincian={rincian}
                  />
               </>
            )}
            <p className="text-muted-foreground mt-auto flex gap-2 border-t pt-4 text-xs">
               <Lightbulb className="text-kategori-2 size-4 shrink-0" aria-hidden="true" />
               Perhitungan persentase diperoleh dari Rumus = (Jumlah AKM Feeder/AKM Siakad) x 100%
            </p>
         </KartuBagian>
         <div className="min-w-0 xl:col-span-2">
            <KartuBagian
               judul="Total AKM"
               info="Total AKM membandingkan AKM Siakad dengan AKM Neo Feeder pada setiap program studi. AKM Neo Feeder diperbarui paling lambat setiap 10 menit. Apabila data total AKM tidak muncul atau tidak ada, silakan periksa data di Profeeder."
               periode={periode}
            >
               {ringkasan.feeder === null && per_prodi.length > 0 && <p className="text-muted-foreground">{FEEDER_GAGAL}</p>}
               {per_prodi.length > 0 ? <GrafikAkm data={per_prodi} /> : kosong}
            </KartuBagian>
         </div>
      </div>
   );
}

export default function Page() {
   return (
      <HalamanDetail<DetailPelaporan> judul="Detail Pelaporan PDDikti" url={`${endpoint}/pelaporan`} skeleton="beranda_pelaporan">
         {(data) => <Isi data={data} />}
      </HalamanDetail>
   );
}
