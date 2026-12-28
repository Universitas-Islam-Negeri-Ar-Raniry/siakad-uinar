import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ReactApexChart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";

export default function PieSKSTempuh({
   contentDetail,
}: {
   contentDetail: { sks_tempuh?: { belum_lulus: number; sks_lulus: number; total_sks?: number } };
}) {
   const state = {
      series: [contentDetail?.sks_tempuh?.belum_lulus ?? 0, contentDetail?.sks_tempuh?.sks_lulus ?? 0],
      options: {
         chart: {
            width: 480,
            type: "pie",
            offsetY: -100,
         },
         labels: ["Belum Lulus", "Lulus"],
         legend: {
            show: false,
         },
         plotOptions: {
            pie: {
               dataLabels: {
                  external: {
                     show: true,
                  },
               },
            },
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
      } satisfies ApexOptions,
   };

   return (
      <Card>
         <CardHeader>
            <CardTitle>SKS Tempuh</CardTitle>
         </CardHeader>
         <CardContent className="h-72 w-full">
            <ReactApexChart options={state.options} series={state.series} type="pie" height={480} />
         </CardContent>
      </Card>
   );
}
