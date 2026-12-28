import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ProgramStudi } from "@/lib/types/program_studi";
import type { StatusSemester } from "@/lib/types/status_semester";
import ReactApexChart from "react-apexcharts";

export default function GrafikSKSDiambil({
   contentDetail,
}: {
   contentDetail: {
      program_studi: ProgramStudi;
      status_semester: StatusSemester[];
   };
}) {
   const state = {
      series: [
         {
            name: "SKS Tempuh",
            data: Array.from(
               { length: contentDetail?.program_studi?.tingkat_pend?.max_studi ?? 0 },
               (_, index) => contentDetail?.status_semester?.find((e) => e.semester === index + 1)?.sks_semester ?? null,
            ),
         },
      ],
      options: {
         annotations: {
            xaxis: [
               {
                  x: contentDetail?.program_studi?.tingkat_pend.masa_studi,
                  x2: contentDetail?.program_studi?.tingkat_pend.max_studi,
                  fillColor: "#FEB019",
                  opacity: 0.15,
                  label: {
                     borderColor: "#FEB019",
                     style: {
                        fontSize: "10px",
                        color: "#92710C",
                        background: "#FEF3CD",
                     },
                     orientation: "horizontal",
                     x: Math.round(
                        ((contentDetail?.program_studi?.tingkat_pend.masa_studi ?? 0) +
                           (contentDetail?.program_studi?.tingkat_pend.max_studi ?? 0)) /
                           2,
                     ),
                     text: "Semester Peringatan",
                  },
               },
            ],
         },
         chart: {
            height: 350,
            type: "area" as const,
            zoom: {
               enabled: false,
            },
            toolbar: {
               show: false,
            },
         },
         dataLabels: {
            enabled: false,
         },
         stroke: {
            curve: "straight" as const,
         },
         xaxis: {
            categories: Array.from({ length: contentDetail?.program_studi?.tingkat_pend?.max_studi ?? 0 }, (_, index) => index + 1),
         },
         tooltip: {
            y: {
               formatter: function (val: number) {
                  return `${val} sks`;
               },
            },
            x: {
               formatter: function (val: number) {
                  return `Semester ${val}`;
               },
            },
         },
      },
   };

   return (
      <Card>
         <CardHeader>
            <CardTitle>Perkuliahan Mahasiswa</CardTitle>
         </CardHeader>
         <CardContent className="h-72 w-full">
            <ReactApexChart options={state.options} series={state.series} type="area" height={288} />
         </CardContent>
      </Card>
   );
}
