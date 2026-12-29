import Grafik from "../../component/grafik";
import { formatAngka, skalaSumbu } from "../../utils";
import { langkahSumbu, type DetailMahasiswa } from "../utils";

/** Menurut `jenis_keluar.id`, supaya warnanya tetap saat filter berubah. Jenis lain memakai nama dari SIAKAD. */
const TAMPILAN: Record<string, { nama?: string; warna: string }> = {
   "2": { nama: "Mutasi", warna: "var(--mutasi-1)" },
   "3": { warna: "var(--mutasi-2)" },
   "4": { nama: "Mengundurkan Diri / Keluar", warna: "var(--mutasi-3)" },
   "5": { warna: "var(--mutasi-4)" },
   "6": { nama: "Wafat", warna: "var(--mutasi-5)" },
};
const WARNA_LAIN = "var(--kategori-5)";
const LEBAR_BATANG = 44;

export default function GrafikMutasi({ data }: Readonly<{ data: DetailMahasiswa["mutasi"] }>) {
   const { per_prodi: prodi } = data;
   if (prodi.length === 0) return <p className="text-muted-foreground">Tidak ada mutasi mahasiswa pada periode ini.</p>;

   const jenis = data.jenis.map((item) => ({
      ...item,
      nama: TAMPILAN[item.id]?.nama ?? item.nama,
      warna: TAMPILAN[item.id]?.warna ?? WARNA_LAIN,
   }));
   const total = prodi.map((item) => item.total);

   return (
      <>
         <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            {jenis.map(({ id, nama, jumlah, warna }) => (
               <li key={id} className="flex items-center gap-2">
                  <span className="size-3 rounded-sm" style={{ backgroundColor: warna }} aria-hidden="true" />
                  <span className="text-muted-foreground">{nama}</span>
                  <span className="font-medium tabular-nums">{formatAngka(jumlah)}</span>
               </li>
            ))}
         </ul>
         <div className="overflow-x-auto [scrollbar-width:thin]">
            <div style={{ minWidth: prodi.length * LEBAR_BATANG }}>
               <Grafik
                  jenis="bar"
                  tinggi={360}
                  series={jenis.map(({ id, nama }) => ({ name: nama, data: prodi.map((item) => item.jumlah[id] ?? 0) }))}
                  kategori={prodi.map(({ kode }) => kode)}
                  label={`Mutasi mahasiswa per program studi. ${prodi.map((item) => `${item.nama}: ${item.total}`).join("; ")}.`}
                  formatNilai={formatAngka}
                  options={{
                     colors: jenis.map(({ warna }) => warna),
                     chart: { stacked: true },
                     legend: { show: false },
                     grid: { borderColor: "var(--border)", strokeDashArray: 4, padding: { left: 8, right: 8 } },
                     plotOptions: {
                        bar: {
                           columnWidth: prodi.length < 6 ? "15%" : "50%",
                           borderRadius: 4,
                           borderRadiusApplication: "end",
                           borderRadiusWhenStacked: "last",
                           dataLabels: {
                              total: {
                                 enabled: true,
                                 formatter: (nilai) => formatAngka(Number(nilai)),
                                 style: { color: "var(--foreground)", fontSize: "12px", fontWeight: 500 },
                              },
                           },
                        },
                     },
                     // Hanya jumlah totalnya yang ditulis di puncak batang; rinciannya ada di tooltip.
                     dataLabels: { enabled: true, formatter: () => "" },
                     fill: { opacity: 1 },
                     stroke: { width: 1, colors: ["var(--card)"] },
                     xaxis: { labels: { rotate: -45, rotateAlways: true, maxHeight: 64, hideOverlappingLabels: false } },
                     yaxis: skalaSumbu(total, langkahSumbu(Math.max(...total))),
                     tooltip: {
                        shared: true,
                        intersect: false,
                        x: { formatter: (_, opsi?: { dataPointIndex: number }) => prodi[opsi?.dataPointIndex ?? 0]?.nama ?? "" },
                        y: { formatter: (nilai) => `${formatAngka(nilai)} mahasiswa` },
                     },
                  }}
               />
            </div>
         </div>
      </>
   );
}
