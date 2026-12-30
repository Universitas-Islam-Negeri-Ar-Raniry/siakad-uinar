import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { BriefcaseBusiness, Users } from "lucide-react";
import CatatanPenting from "../component/catatan-penting";
import HalamanDetail from "../component/halaman-detail";
import KartuBagian from "../component/kartu-bagian";
import Donat from "../pelaporan/component/donat";
import { endpoint, formatAngka, formatDesimal } from "../utils";
import { AngkaUtama, CatatanKaki, PerubahanPeriode } from "./component/bagian";
import GrafikBatang from "./component/grafik-batang";
import KartuKesesuaian from "./component/kartu-kesesuaian";
import KartuStatus from "./component/kartu-status";
import KartuTempatKerja from "./component/kartu-tempat-kerja";
import TabelProdi from "./component/tabel-prodi";
import { DETAIL_TRACER_KOSONG } from "./tracer-kosong";
import { WAKTU_TUNGGU, persenDari, type DetailLulusan } from "./utils";

const formatBulan = (nilai: number) => `±${formatDesimal(nilai, 1)} Bulan`;

function Isi({ data }: Readonly<{ data: DetailLulusan }>) {
   const tracer = DETAIL_TRACER_KOSONG;
   const { tahun, jumlah, jumlah_lalu } = data;
   const periode = `Tahun Selesai ${tahun}`;

   return (
      <>
         {tracer.responden === 0 && (
            <CatatanPenting>
               SIAKAD belum menyimpan data tracer study, jadi pengisian, status lulusan, waktu tunggu, kesesuaian bidang kerja, dan tempat
               kerja masih nol. Jumlah lulusan, IPK, dan masa studi sudah memakai data asli.
            </CatatanPenting>
         )}

         <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 md:max-xl:[&>:last-child]:col-span-2">
            <KartuBagian
               judul="Pengisian Tracer Study"
               info="Persentase lulusan yang sudah mengisi tracer study dibandingkan dengan seluruh lulusan pada tahun akademik ini."
               periode={periode}
            >
               <AngkaUtama ikon={Users} angka={formatAngka(tracer.responden)}>
                  <Tooltip>
                     <TooltipTrigger asChild>
                        <p className="w-fit">
                           dari total{" "}
                           <span className="font-medium text-emerald-700 tabular-nums dark:text-emerald-400">{formatAngka(jumlah)}</span>{" "}
                           lulusan
                        </p>
                     </TooltipTrigger>
                     <TooltipContent>Tahun akademik lalu: {formatAngka(jumlah_lalu)} lulusan</TooltipContent>
                  </Tooltip>
               </AngkaUtama>
               <Donat
                  persen={persenDari(tracer.responden, jumlah)}
                  label="Pengisian"
                  rincian={`${formatAngka(tracer.responden)} dari ${formatAngka(jumlah)} lulusan mengisi tracer study`}
                  warna="stroke-kategori-1"
               />
               <CatatanKaki isi={["Target minimum pengisian belum ditetapkan di SIAKAD."]} />
            </KartuBagian>

            <KartuStatus tracer={tracer} tahun={tahun} />

            <KartuBagian
               judul="Waktu Tunggu Lulusan"
               info="Lama lulusan mendapat pekerjaan pertama, dihitung dari tanggal lulus. Kategori <0 Bulan berarti sudah bekerja sebelum lulus."
               periode={periode}
            >
               <AngkaUtama ikon={BriefcaseBusiness} angka={formatBulan(tracer.rerata_bulan)}>
                  <PerubahanPeriode nilai={tracer.rerata_bulan} lalu={tracer.lalu?.rerata_bulan ?? null} format={formatBulan} turunBaik />
               </AngkaUtama>
               <GrafikBatang
                  judul="Waktu tunggu lulusan"
                  tinggi={260}
                  batang={WAKTU_TUNGGU.map(({ nama, lama }) => ({
                     nama,
                     jumlah: tracer.waktu_tunggu[nama],
                     warna: lama ? "var(--kategori-4)" : undefined,
                  }))}
               />
               <CatatanKaki
                  isi={[
                     "Waktu tunggu dihitung dari tanggal lulus sampai mendapat pekerjaan pertama.",
                     "Batang biru berarti paling lama 6 bulan, batang kuning lebih dari 6 bulan.",
                  ]}
               />
            </KartuBagian>
         </div>

         <div className="grid gap-4 xl:grid-cols-3">
            <div className="min-w-0 xl:col-span-2">
               <KartuKesesuaian tracer={tracer} tahun={tahun} />
            </div>
            <KartuTempatKerja tracer={tracer} tahun={tahun} />
         </div>

         <TabelProdi data={data} tracer={tracer} />
      </>
   );
}

export default function Page() {
   return (
      <HalamanDetail<DetailLulusan> judul="Detail Lulusan" url={`${endpoint}/lulusan`} skeleton="beranda_lulusan">
         {(data) => <Isi data={data} />}
      </HalamanDetail>
   );
}
