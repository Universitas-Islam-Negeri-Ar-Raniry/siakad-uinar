import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ReactApexChart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";
import type { StatusSemester } from "@/lib/types/status_semester";

export default function GrafikIndeksPrestasi({ contentDetail }: { contentDetail: { status_semester: StatusSemester[] } }) {
   const state = {
      series: [
         {
            name: "IPS",
            data: contentDetail?.status_semester?.map((item) => item.ips ?? 0) ?? [],
         },
         {
            name: "IPK",
            data: contentDetail?.status_semester?.map((item) => item.ipk ?? 0) ?? [],
         },
         {
            name: "IPK Lulus",
            data: contentDetail?.status_semester?.map((item) => item.ipk_lulus ?? 0) ?? [],
         },
      ],
      options: {
         chart: {
            height: 350,
            type: "area",
            toolbar: {
               show: false,
            },
         },
         dataLabels: {
            enabled: false,
         },
         stroke: {
            curve: "smooth",
         },
         xaxis: {
            categories: contentDetail.status_semester?.map((item) => String(item.semester)) ?? [],
         },
         yaxis: {
            labels: {
               formatter: function (val: number) {
                  return String(val);
               },
            },
         },
         tooltip: {
            x: {
               formatter: function (value: number) {
                  return `Semester ${value}`;
               },
            },
         },
      } satisfies ApexOptions,
   };

   return (
      <Card>
         <CardHeader>
            <CardTitle>Indeks Prestasi</CardTitle>
         </CardHeader>
         <CardContent className="h-72 w-full">
            <ReactApexChart options={state.options} series={state.series} type="area" height={288} />
         </CardContent>
      </Card>
   );
}
