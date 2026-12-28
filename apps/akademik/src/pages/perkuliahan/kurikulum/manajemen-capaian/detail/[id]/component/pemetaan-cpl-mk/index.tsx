import { FieldGroup, FieldSet } from "@/components/ui/field";
import type { ManajemenCapaian } from "@/lib/types/manajemen_capaian";
import { DataTable } from "@/components/data-table";
import { defineColumns } from "@/lib/define-columns";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { MatakuliahKurikulum } from "@/lib/types/matakuliah_kurikulum";
import type { ManajemenCpl } from "@/lib/types/manajemen_cpl";
import type { PemetaanCplMk } from "@/lib/types/pemetaan_cpl_mk";
import type { Row } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "boneyard-js/react";

export default function PemetaanCPLMK({ content, endpoint }: { content: ManajemenCapaian; endpoint: string }) {
   const { isLoading, content: contentDetail } = useGetQueryDetail<{
      matakuliah_kurikulum: MatakuliahKurikulum[];
      manajemen_cpl: ManajemenCpl[];
      pemetaan_cpl_mk: PemetaanCplMk[];
   }>({
      endpoint,
      params: {
         id_program_studi: String(content.id_program_studi),
         id_tahun_kurikulum: String(content.id_tahun_kurikulum),
         id_manajemen_capaian: String(content.id),
      },
   });

   const pemetaanCPLMKColumns =
      contentDetail?.manajemen_cpl?.map((item) => ({
         header: item.kode,
         meta: {
            className: "text-center",
            tooltip: item.deskripsi,
         },
         cell: ({ row }: { row: Row<MatakuliahKurikulum> }) => {
            const { original } = row;

            const status = contentDetail.pemetaan_cpl_mk.find(
               (e) => e.id_matakuliah === original.id_matakuliah && e.id_manajemen_cpl === item.id,
            )?.is_digunakan;

            return (
               status === "IYA" && (
                  <div className="flex justify-center m-0 p-0">
                     <Checkbox className="m-0 p-0" checked={true} />
                  </div>
               )
            );
         },
      })) ?? [];

   const columns = defineColumns<MatakuliahKurikulum>()([
      {
         accessorKey: "semester",
         header: "sem.",
         meta: {
            className: "text-center",
         },
      },
      {
         header: "kode",
         accessorKey: "matakuliah.kode",
         cell: ({ row }) => {
            const { original } = row;
            return (
               <Button asChild variant="link" className="p-0 h-6">
                  <Link to={`/perkuliahan/kurikulum/matakuliah/detail/${original.id_matakuliah}`} target="_blank">
                     {original.matakuliah.kode}
                  </Link>
               </Button>
            );
         },
      },
      {
         header: "mata kuliah",
         accessorKey: "matakuliah.nama",
      },
      {
         header: "sks",
         accessorKey: "matakuliah.sks",
         meta: {
            className: "text-center",
         },
      },
      {
         header: "pemetaan cpl -> mk",
         meta: {
            className: "text-center",
         },
         columns: pemetaanCPLMKColumns,
      },
   ]);

   return (
      <Skeleton loading={isLoading} className="mt-4" name="data_table">
         <FieldSet className="mt-4">
            <FieldGroup className="gap-3">
               <DataTable
                  usePagination={false}
                  total={contentDetail?.matakuliah_kurikulum?.length ?? 0}
                  columns={columns}
                  data={contentDetail?.matakuliah_kurikulum ?? []}
               />
            </FieldGroup>
         </FieldSet>
      </Skeleton>
   );
}
