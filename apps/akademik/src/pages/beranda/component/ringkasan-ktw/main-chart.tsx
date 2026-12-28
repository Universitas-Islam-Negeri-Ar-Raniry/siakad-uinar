import { ChartPie } from "lucide-react";
import { useMemo } from "react";
import type { ApexOptions } from "apexcharts";
import ReactApexChart from "react-apexcharts";
import type { DetailContent, FilterValues, TingkatPendidikan } from "../../utils";

const numberFormatter = new Intl.NumberFormat("id-ID");

const pieOptions: ApexOptions = {
   chart: {
      type: "donut",
   },
   labels: ["Lulus Tepat Waktu", "Lulus Terlambat", "Cuti", "Non Aktif"],
   plotOptions: {
      pie: {
         // Round the corners of every slice (px)
         borderRadius: 8,
         // Leave a gap between adjacent slices (px)
         spacing: 3,
         donut: {
            size: "68%",
            labels: {
               show: false,
            },
         },
      },
   },
   stroke: {
      width: 0,
   },
   dataLabels: {
      enabled: false,
   },
   legend: {
      position: "bottom",
   },
   responsive: [
      {
         breakpoint: 480,
         options: {
            chart: {
               width: 320,
            },
         },
      },
   ],
};

export default function MainChart({
   content,
   masaStudi,
   params,
}: {
   content: DetailContent;
   masaStudi: TingkatPendidikan;
   params: FilterValues;
}) {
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
            name: "Lulus Tepat Waktu (KTW)",
            data: trenKelulusan.map((item) => item?.persentase_lulus_tepat_waktu),
         },
         {
            name: `Lulus Terlambat (> ${masaStudi[params.jenjang]?.masa_studi ?? 0} sem)`,
            data: trenKelulusan.map((item) => item?.persentase_lulus_terlambat),
         },
      ];
   }, [trenKelulusan, masaStudi, params.jenjang]);

   const options: ApexOptions = {
      chart: {
         type: "bar",
         height: 288,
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
               return `${val}%`;
            },
         },
      },
   };

   const buildSeriesPie = useMemo(() => {
      return [
         {
            data: [
               { x: "Lulus Tepat Waktu", y: Number(content?.lulus_tepat_waktu ?? 0) },
               { x: "Lulus Terlambat", y: Number(content?.lulus_terlambat ?? 0) },
               { x: "Cuti", y: Number(content?.cuti ?? 0) },
               { x: "Non Aktif", y: Number(content?.non_aktif ?? 0) },
            ],
         },
      ];
   }, [content?.cuti, content?.lulus_tepat_waktu, content?.lulus_terlambat, content?.non_aktif]);

   return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-4">
         <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
               <div>
                  <h4 className="font-bold text-slate-800 text-base">Tren Kelulusan Tepat Waktu (KTW) per Cohort / Angkatan</h4>
                  <p className="text-xs text-slate-500">
                     Perbandingan persentase lulusan tepat waktu (≤ {masaStudi[params.jenjang]?.masa_studi ?? 0} Semester) vs
                     Terlambat (&gt; {masaStudi[params.jenjang]?.masa_studi ?? 0} Semester)
                  </p>
               </div>
               <span className="bg-slate-100 text-slate-600 text-xs px-2.5 py-1 rounded-md font-medium">5 Angkatan Terakhir</span>
            </div>
            <div className="h-72 w-full">
               <ReactApexChart type="bar" options={options} series={buildSeries} height={370} />
            </div>
         </div>

         <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
               <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold text-slate-800 text-base">Proporsi Status Kelulusan</h4>
                  <ChartPie className="text-slate-400" />
               </div>
               <p className="text-xs text-slate-500 mb-4">Distribusi status lulusan & keaktifan angkatan terpilih</p>
               <div className="h-72 w-full flex items-center justify-center">
                  <ReactApexChart options={pieOptions} series={buildSeriesPie} type="donut" height={288} />
               </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-center text-xs">
               <div className="p-2 bg-slate-50 rounded">
                  <div className="text-slate-400">Total Mahasiswa</div>
                  <div className="font-bold text-slate-800 text-sm" id="statTotalMhs">
                     {numberFormatter.format(content?.total_mahasiswa ?? 0)}
                  </div>
               </div>
               <div className="p-2 bg-emerald-50 rounded">
                  <div className="text-emerald-700">Lulus KTW</div>
                  <div className="font-bold text-emerald-800 text-sm" id="statLulusKtw">
                     {numberFormatter.format(content?.lulus_tepat_waktu ?? 0)}
                  </div>
               </div>
            </div>
         </div>
      </div>
   );
}
