import { useMemo } from "react";
import type { DetailContent } from "../../utils";
import type { ApexOptions } from "apexcharts";
import ReactApexChart from "react-apexcharts";

export default function SecondaryChart({ content }: { content: DetailContent }) {
   const trenKelulusan = useMemo(
      () => (Array.isArray(content?.tren_kelulusan) ? content.tren_kelulusan : []),
      [content],
   );
   const trenData = useMemo(() => {
      return [...new Set(trenKelulusan.map((item) => `Angkatan ${item.angkatan}`))];
   }, [trenKelulusan]);

   const buildSeries = useMemo(() => {
      return [
         {
            name: "Rata - Rata IPK Lulusan KTW",
            data: trenKelulusan.map((item) => Number(item?.rata_rata_ipk_lulus_tepat_waktu?.toFixed(2) ?? 0)),
         },
         {
            name: "Rata - Rata IPK Terlambat",
            data: trenKelulusan.map((item) => Number(item?.rata_rata_ipk_lulus_terlambat?.toFixed(2) ?? 0)),
         },
      ];
   }, [trenKelulusan]);

   const options: ApexOptions = {
      chart: {
         type: "bar",
         height: 256,
         toolbar: {
            show: false,
         },
      },
      plotOptions: {
         bar: {
            horizontal: false,
            columnWidth: "55%",
            borderRadius: 5,
            borderRadiusApplication: "end",
         },
      },
      dataLabels: {
         enabled: false,
      },
      stroke: {
         show: true,
         width: 2,
         colors: ["transparent"],
      },
      xaxis: {
         categories: trenData,
      },
      fill: {
         opacity: 1,
      },
      tooltip: {
         y: {
            formatter: function (val: number) {
               return String(val);
            },
         },
      },
   };

   return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-4">
         <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-3">
               <div>
                  <h4 className="font-bold text-slate-800 text-base">Distribusi Durasi Pengerjaan Tugas Akhir / Skripsi</h4>
                  <p className="text-xs text-slate-500">Dihitung dari SK Pendaftaran Skripsi hingga Tanggal Sidang</p>
               </div>
            </div>
            <div className="h-64 w-full">
               <canvas id="chartDurasiSkripsi"></canvas>
            </div>
         </div>

         <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-3">
               <div>
                  <h4 className="font-bold text-slate-800 text-base">Perbandingan IPK Lulusan: KTW vs Terlambat</h4>
                  <p className="text-xs text-slate-500">Rata-rata IPK kumulatif berdasarkan masa studi</p>
               </div>
               <span className="bg-slate-100 text-slate-600 text-xs px-2.5 py-1 rounded-md font-medium">5 Angkatan Terakhir</span>
            </div>
            <div className="h-64 w-full">
               <ReactApexChart type="bar" options={options} series={buildSeries} height={256} />
            </div>
         </div>
      </div>
   );
}
