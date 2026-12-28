import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ReactApexChart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";

export default function PiePerbandinganNilai({
   contentDetail,
}: {
   contentDetail: {
      perbandingan_nilai: { nilai_huruf: string; sum_sks: number }[];
   };
}) {
   const state = {
      series: contentDetail?.perbandingan_nilai?.map((item) => item.sum_sks) ?? [],
      options: {
         chart: {
            width: 480,
            type: "pie",
            offsetY: -100,
         },
         labels: contentDetail?.perbandingan_nilai?.map((item) => item.nilai_huruf) ?? [],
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
