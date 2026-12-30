import Grafik from "../../component/grafik";
import { formatAngka, skalaSumbu } from "../../utils";
import { langkahSumbu, type ProdiPelaporan } from "../utils";

const LEBAR_PRODI = 92;

const SERI = [
   { nama: "AKM Siakad", warna: "var(--kategori-4)", kelas: "bg-kategori-4" },
   { nama: "AKM Neo Feeder", warna: "var(--kategori-1)", kelas: "bg-kategori-1" },
];

export default function GrafikAkm({ data }: Readonly<{ data: ProdiPelaporan[] }>) {
   const nilai = data.flatMap(({ siakad, feeder }) => [siakad, feeder ?? 0]);
   const skala = skalaSumbu(nilai, langkahSumbu(Math.max(...nilai)));

   return (
      <>
         <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {SERI.map(({ nama, kelas }) => (
               <li key={nama} className="flex items-center gap-2">
                  <span className={`size-2.5 rounded-full ${kelas}`} aria-hidden="true" />
                  {nama}
               </li>
            ))}
         </ul>
         <div
            role="region"
            aria-label="Grafik AKM per program studi, bisa digeser ke kanan"
            tabIndex={0}
            className="focus-visible:ring-ring/50 [&::-webkit-scrollbar-thumb]:bg-border overflow-x-auto rounded-md outline-none focus-visible:ring-3 [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-thumb]:rounded-full"
         >
            <div style={{ minWidth: data.length * LEBAR_PRODI }}>
               <Grafik
                  jenis="bar"
                  tinggi={560}
                  label={`AKM Siakad dan AKM Neo Feeder. ${data.map(({ nama, siakad, feeder }) => `${nama}: ${formatAngka(siakad)} dan ${feeder === null ? "tidak diketahui" : formatAngka(feeder)}`).join("; ")}.`}
                  series={[
                     { name: SERI[0].nama, data: data.map(({ siakad }) => siakad) },
                     { name: SERI[1].nama, data: data.map(({ feeder }) => feeder) },
                  ]}
                  kategori={data.map(({ kode }) => kode)}
                  formatNilai={formatAngka}
                  options={{
                     colors: SERI.map(({ warna }) => warna),
                     legend: { show: false },
                     grid: { borderColor: "var(--border)", strokeDashArray: 4, padding: { top: 8, left: 8, right: 8 } },
                     // Saat prodinya sedikit, kolom dipersempit supaya batangnya tidak melebar memenuhi kartu.
                     plotOptions: {
                        bar: {
                           columnWidth: `${Math.min(80, data.length * 8)}%`,
                           borderRadius: 4,
                           borderRadiusApplication: "end",
                           dataLabels: { position: "top", hideOverflowingLabels: false },
                        },
                     },
                     stroke: { show: true, width: 2, colors: ["transparent"] },
                     dataLabels: {
                        enabled: true,
                        offsetY: -18,
                        formatter: (isi) => (isi === null ? "" : formatAngka(Number(isi))),
                        style: { fontSize: "11px", fontWeight: 500, colors: ["var(--foreground)"] },
                     },
                     xaxis: { labels: { rotate: 0, hideOverlappingLabels: false, style: { fontSize: "11px" } } },
                     yaxis: { ...skala, labels: { formatter: formatAngka } },
                     tooltip: {
                        shared: true,
                        intersect: false,
                        x: { formatter: (_, konteks) => data[konteks?.dataPointIndex ?? -1]?.nama ?? "" },
                        y: { formatter: (isi) => (isi === null || isi === undefined ? "tidak diketahui" : `${formatAngka(isi)} AKM`) },
                     },
                  }}
               />
            </div>
         </div>
      </>
   );
}
