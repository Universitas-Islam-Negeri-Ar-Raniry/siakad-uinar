import ReactApexChart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";
import type { ResponseTranskripOBE } from "./utils";

export default function Grafik({ results }: { results: ResponseTranskripOBE[] }) {
   const stateBar = {
      series: [
         {
            name: "Capaian",
            data: results.map((item) => Number(item.capaian || 0)),
         },
      ],
      options: {
         chart: {
            type: "bar",
            height: 350,
            toolbar: {
               show: false,
            },
         } as ApexOptions["chart"],
         plotOptions: {
            bar: {
               borderRadius: 4,
               borderRadiusApplication: "end",
               horizontal: true,
            },
         },
         dataLabels: {
            enabled: false,
         },
         title: {
            text: "Grafik Bar Capaian CPL",
            align: "center",
         },
         xaxis: {
            categories: results.map((item) => item.kode),
            labels: {
               formatter: function (val: string) {
                  return val;
               },
            },
         },
      } satisfies ApexOptions,
   };

   const stateRadar = {
      series: [
         {
            name: "Capaian",
            data: results.map((item) => Number(item.capaian || 0)),
         },
         {
            name: "Target",
            data: results.map((item) => Number(item.target || 0)),
         },
      ],
      options: {
         chart: {
            height: 350,
            type: "radar",
            toolbar: {
               show: false,
            },
         } as ApexOptions["chart"],
         title: {
            text: "Radar CPL Mahasiswa",
            align: "center",
         },
         xaxis: {
            categories: results.map((item) => `${item.kode} / ${item.target}`),
         },
      } satisfies ApexOptions,
   };

   return (
      <div className="row">
         <div className="col-12 col-md-6">
            <ReactApexChart options={stateBar.options} series={stateBar.series} type="bar" height={350} />
         </div>
         <div className="col-12 col-md-6">
            <ReactApexChart options={stateRadar.options} series={stateRadar.series} type="radar" height={350} />
         </div>
      </div>
   );
}
