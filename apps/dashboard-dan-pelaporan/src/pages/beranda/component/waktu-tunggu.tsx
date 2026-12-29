import { Medal } from "lucide-react";
import { formatAngka } from "../utils";
import Grafik from "./grafik";
import type { Tracer } from "./tracer-kosong";

type Props = { data: Tracer; lulusan: number };

export default function WaktuTunggu({ data, lulusan }: Readonly<Props>) {
   const jumlah = data.waktu_tunggu.map((item) => item.jumlah);
   const biru = "font-medium text-blue-600 tabular-nums dark:text-blue-400";

   return (
      <div className="flex flex-1 flex-col">
         <Grafik
            jenis="bar"
            tinggi={200}
            label={`Waktu tunggu lulusan: ${data.waktu_tunggu.map((item) => `${item.nama} ${formatAngka(item.jumlah)}`).join(", ")}`}
            series={[{ name: "Lulusan", data: jumlah }]}
            kategori={data.waktu_tunggu.map(({ nama }) => nama.split(" "))}
            formatNilai={formatAngka}
            options={{
               grid: { borderColor: "var(--border)", strokeDashArray: 4 },
               plotOptions: {
                  bar: { columnWidth: "45%", borderRadius: 4, borderRadiusApplication: "end", dataLabels: { position: "top" } },
               },
               dataLabels: { enabled: true, offsetY: -20, style: { fontSize: "12px", colors: ["var(--foreground)"] } },
               xaxis: { labels: { rotate: 0 } },
               yaxis: {
                  min: 0,
                  max: Math.max(1, ...jumlah),
                  tickAmount: Math.min(4, Math.max(1, ...jumlah)),
                  labels: { formatter: (nilai) => formatAngka(Math.round(nilai)) },
               },
            }}
         />
         <p className="mt-auto flex items-start gap-2 border-t pt-3 text-sm">
            <Medal className="mt-0.5 size-5 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <span className="min-w-0">
               Rerata waktu tunggu hanya <span className={biru}>± {formatAngka(data.rerata_bulan)} Bulan</span> berdasarkan survei dari{" "}
               <span className={biru}>
                  {formatAngka(data.responden)}/{formatAngka(lulusan)}
               </span>{" "}
               lulusan
            </span>
         </p>
      </div>
   );
}
