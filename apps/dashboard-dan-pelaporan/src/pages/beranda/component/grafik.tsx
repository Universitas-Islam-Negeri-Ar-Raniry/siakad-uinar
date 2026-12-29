import type { ApexOptions } from "apexcharts";
import ReactApexChart from "react-apexcharts";

type Props = {
   jenis: "area" | "bar" | "line";
   series: { name: string; data: (number | null)[] }[];
   /** Isi berupa array ditulis dalam beberapa baris. */
   kategori: string[] | string[][];
   /** Dibacakan pembaca layar sebagai pengganti grafik. */
   label: string;
   tinggi: number;
   formatNilai: (nilai: number) => string;
   options?: ApexOptions;
};

/** ApexCharts dengan tampilan dasar dashboard. Warna memakai variabel CSS supaya mengikuti tema terang dan gelap. */
export default function Grafik({ jenis, series, kategori, label, tinggi, formatNilai, options }: Readonly<Props>) {
   return (
      <div role="img" aria-label={label} className="min-w-0">
         <ReactApexChart
            type={jenis}
            height={tinggi}
            series={series}
            options={{
               colors: ["var(--kategori-1)"],
               dataLabels: { enabled: false },
               grid: { borderColor: "var(--border)", padding: { left: 8, right: 8 } },
               stroke: { curve: "straight", width: jenis === "bar" ? 0 : 2 },
               ...options,
               chart: {
                  fontFamily: "inherit",
                  foreColor: "var(--muted-foreground)",
                  toolbar: { show: false },
                  zoom: { enabled: false },
                  animations: { enabled: !window.matchMedia("(prefers-reduced-motion: reduce)").matches },
                  ...options?.chart,
               },
               xaxis: {
                  categories: kategori,
                  axisBorder: { show: false },
                  axisTicks: { show: false },
                  tooltip: { enabled: false },
                  ...options?.xaxis,
               },
               yaxis: { min: 0, tickAmount: 4, labels: { formatter: formatNilai }, ...options?.yaxis },
            }}
         />
      </div>
   );
}
