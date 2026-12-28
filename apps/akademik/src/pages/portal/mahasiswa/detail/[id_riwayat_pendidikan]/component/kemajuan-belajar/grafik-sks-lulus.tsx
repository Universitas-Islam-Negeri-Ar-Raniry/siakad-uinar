import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ProgramStudi } from "@/lib/types/program_studi";
import type { StatusSemester } from "@/lib/types/status_semester";
import ReactApexChart from "react-apexcharts";

export default function GrafikSKSLulus({
   contentDetail,
}: {
   contentDetail: {
      program_studi: ProgramStudi;
      status_semester: StatusSemester[];
      total_sks_kurikulum: number;
   };
}) {
   const state = {
      series: [
         {
            name: "SKS Semester",
            data: Array.from(
               { length: contentDetail?.program_studi?.tingkat_pend?.max_studi ?? 0 },
               (_, index) => contentDetail?.status_semester?.find((e) => e.semester === index + 1)?.sks_semester ?? null,
            ),
         },
         {
            name: "SKS Lulus",
            data: Array.from(
               { length: contentDetail?.program_studi?.tingkat_pend?.max_studi ?? 0 },
               (_, index) => contentDetail?.status_semester?.find((e) => e.semester === index + 1)?.sks_lulus ?? null,
            ),
         },
      ],
      options: {
         yaxis: {
            min: 0,
            max:
               (contentDetail?.total_sks_kurikulum ?? 0) >
               (contentDetail?.program_studi?.informasi_akademik_program_studi?.sks_lulus_minimal ?? 0)
                  ? (contentDetail?.total_sks_kurikulum ?? 0)
                  : (contentDetail?.program_studi?.informasi_akademik_program_studi?.sks_lulus_minimal ?? 0),
         },
         annotations: {
            yaxis: [
               {
                  y: contentDetail?.program_studi?.informasi_akademik_program_studi?.sks_lulus_minimal,
                  borderColor: "#FF4560",
                  borderWidth: 2,
                  strokeDashArray: 8,
                  label: {
                     borderColor: "#FF4560",
                     borderWidth: 2,
                     style: {
                        color: "#fff",
                        background: "#FF4560",
                        fontSize: "12px",
                        fontWeight: "bold",
                        padding: {
                           left: 8,
                           right: 8,
                           top: 4,
                           bottom: 4,
                        },
                     },
                     text: `Batas Lulus : ${contentDetail?.program_studi?.informasi_akademik_program_studi?.sks_lulus_minimal} SKS`,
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
            <CardTitle>SKS Lulus</CardTitle>
         </CardHeader>
         <CardContent className="h-72 w-full">
            <ReactApexChart options={state.options} series={state.series} type="area" height={288} />
         </CardContent>
      </Card>
   );
}
