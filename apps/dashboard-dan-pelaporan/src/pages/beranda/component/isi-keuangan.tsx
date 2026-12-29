import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { ApexOptions } from "apexcharts";
import { formatRupiahRingkas, skalaSumbu } from "../utils";
import DialogDetail from "./dialog-detail";
import Grafik from "./grafik";
import type { Keuangan } from "./keuangan-contoh";

const MILIAR = 1_000_000_000;
const BULAN = Array.from({ length: 12 }, (_, bulan) => new Intl.DateTimeFormat("id-ID", { month: "long" }).format(new Date(2000, bulan)));

const formatSumbu = (nilai: number) => (nilai === 0 ? "0" : `${Math.round(nilai / MILIAR)}M`);

/** Biru untuk seri utama, kuning untuk pembanding. */
const GAYA: ApexOptions = {
   colors: ["var(--kategori-1)", "var(--kategori-4)"],
   grid: { borderColor: "var(--border)", strokeDashArray: 4, padding: { left: 8, right: 8 } },
   legend: {
      position: "top",
      horizontalAlign: "left",
      markers: { size: 5, shape: "circle", strokeWidth: 0, offsetX: -4 },
      itemMargin: { horizontal: 8 },
   },
};

const sumbuY = (nilai: number[], langkah: number): ApexOptions["yaxis"] => ({
   ...skalaSumbu(nilai, langkah),
   labels: { formatter: formatSumbu },
});
const tooltip: ApexOptions["tooltip"] = { shared: true, intersect: false, y: { formatter: (nilai) => formatRupiahRingkas(nilai) } };

export default function IsiKeuangan({ data }: Readonly<{ data: Keuangan }>) {
   const { tahun, per_periode, tahun_ini, tahun_lalu } = data;
   const tahunIni = String(tahun);
   const tahunLalu = String(tahun - 1);

   return (
      <div className="flex flex-1 flex-col gap-4">
         <Badge variant="outline">Data contoh</Badge>
         <Grafik
            jenis="bar"
            tinggi={280}
            label="Total tagihan dan tagihan terbayar per periode. Angkanya ada di tombol Lihat Detail."
            series={[
               { name: "Total Tagihan", data: per_periode.map(({ tagihan }) => tagihan) },
               { name: "Tagihan Terbayar", data: per_periode.map(({ terbayar }) => terbayar) },
            ]}
            kategori={per_periode.map(({ nama }) => nama.split(" "))}
            formatNilai={formatSumbu}
            options={{
               ...GAYA,
               plotOptions: { bar: { columnWidth: "55%", borderRadius: 4, borderRadiusApplication: "end" } },
               stroke: { show: true, width: 2, colors: ["transparent"] },
               xaxis: { labels: { rotate: 0 } },
               yaxis: sumbuY(
                  per_periode.flatMap(({ tagihan, terbayar }) => [tagihan, terbayar]),
                  20 * MILIAR,
               ),
               tooltip: { ...tooltip, x: { formatter: (_, konteks) => per_periode[konteks?.dataPointIndex ?? -1]?.nama ?? "" } },
            }}
         />
         <section className="flex flex-col gap-2 border-t pt-4">
            <h3 className="text-base font-semibold">Tren Pembayaran Masuk</h3>
            <Grafik
               jenis="line"
               tinggi={300}
               label={`Pembayaran masuk per bulan tahun ${tahunIni} dan ${tahunLalu}. Angkanya ada di tombol Lihat Detail.`}
               series={[
                  { name: tahunIni, data: tahun_ini },
                  { name: tahunLalu, data: tahun_lalu },
               ]}
               kategori={BULAN}
               formatNilai={formatSumbu}
               options={{
                  ...GAYA,
                  markers: { size: 4, strokeWidth: 2, strokeColors: "var(--card)" },
                  xaxis: { labels: { rotate: -45, rotateAlways: true } },
                  yaxis: sumbuY(
                     [...tahun_ini, ...tahun_lalu].map((nilai) => nilai ?? 0),
                     10 * MILIAR,
                  ),
                  tooltip,
               }}
            />
         </section>
         <div className="mt-auto flex justify-end border-t pt-3">
            <DialogDetail
               judul="Keuangan Akademik"
               ringkasan={`Data contoh: tagihan per periode dan pembayaran masuk per bulan tahun ${tahunLalu} dan ${tahunIni}.`}
               catatan="Angka ini hanya contoh dan tidak mengikuti filter. Data sebenarnya tampil setelah sumber data tagihan dan pembayaran tersedia."
            >
               <div className="flex flex-col gap-6">
                  <Table className="max-sm:[&_:is(th,td)]:px-1.5 max-sm:[&_th]:whitespace-normal">
                     <TableHeader>
                        <TableRow>
                           <TableHead>Periode</TableHead>
                           <TableHead className="text-right">Total Tagihan</TableHead>
                           <TableHead className="text-right">Tagihan Terbayar</TableHead>
                        </TableRow>
                     </TableHeader>
                     <TableBody>
                        {per_periode.map(({ nama, tagihan, terbayar }) => (
                           <TableRow key={nama} className="tabular-nums">
                              <TableCell>{nama}</TableCell>
                              <TableCell className="text-right">{formatRupiahRingkas(tagihan)}</TableCell>
                              <TableCell className="text-right">{formatRupiahRingkas(terbayar)}</TableCell>
                           </TableRow>
                        ))}
                     </TableBody>
                  </Table>
                  <Table className="max-sm:[&_:is(th,td)]:px-1.5">
                     <TableHeader>
                        <TableRow>
                           <TableHead>Pembayaran masuk</TableHead>
                           <TableHead className="text-right">{tahunLalu}</TableHead>
                           <TableHead className="text-right">{tahunIni}</TableHead>
                        </TableRow>
                     </TableHeader>
                     <TableBody>
                        {BULAN.map((bulan, i) => {
                           const nilai = tahun_ini[i];
                           return (
                              <TableRow key={bulan} className="tabular-nums">
                                 <TableCell>{bulan}</TableCell>
                                 <TableCell className="text-right">{formatRupiahRingkas(tahun_lalu[i])}</TableCell>
                                 <TableCell className="text-right">{nilai === null ? "—" : formatRupiahRingkas(nilai)}</TableCell>
                              </TableRow>
                           );
                        })}
                     </TableBody>
                  </Table>
               </div>
            </DialogDetail>
         </div>
      </div>
   );
}
