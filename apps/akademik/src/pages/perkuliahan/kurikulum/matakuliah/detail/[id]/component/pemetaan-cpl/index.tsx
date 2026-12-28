import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { Matakuliah } from "@/lib/types/matakuliah";
import type { PemetaanCplMk } from "@/lib/types/pemetaan_cpl_mk";
import { endpoint } from "../../utils";
import { DataTable } from "@/components/data-table";
import { defineColumns } from "@/lib/define-columns";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "boneyard-js/react";
import { isNotEmpty } from "@/lib/utils";

const columns = defineColumns<PemetaanCplMk>()([
   {
      header: "no",
      meta: {
         className: "text-center w-15",
      },
      cell: ({ row }) => {
         return row.index + 1;
      },
   },
   {
      accessorFn: (row) => row.manajemen_cpl.kode,
      header: "kode cpl",
      meta: {
         className: "text-center w-30",
      },
   },
   {
      header: "kategori",
      accessorFn: (row) => row.manajemen_cpl.kategori_cpl.nama,
   },
   {
      header: "Capaian Pembelajaran Lulusan (CPL)",
      cell: ({ row }) => {
         const { original } = row;
         const deskripsi_en = original.manajemen_cpl.deskripsi_en;

         return (
            <>
               <div>{original.manajemen_cpl.deskripsi}</div>
               {deskripsi_en && (
                  <>
                     <Separator className="mt-2" />
                     <div className="mt-2 italic">{deskripsi_en}</div>
                  </>
               )}
            </>
         );
      },
   },
]);

export default function Index({ content }: { content: Matakuliah & { periode_aktif: number } }) {
   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<PemetaanCplMk[]>({
      endpoint,
      id: "pemetaan-cpl",
      params: {
         id_matakuliah: String(content.id),
         id_tahun_kurikulum: String(content.id_tahun_kurikulum),
      },
   });

   return (
      <Skeleton loading={isLoadingDetail} className="mt-4" name="data_table">
         <FieldSet className="mt-4">
            <FieldGroup className="gap-3">
               <DataTable
                  total={isNotEmpty(contentDetail) ? contentDetail?.filter((e) => e.is_digunakan === "IYA").length : 0}
                  columns={columns}
                  data={isNotEmpty(contentDetail) ? contentDetail?.filter((e) => e.is_digunakan === "IYA") : []}
               />
            </FieldGroup>
         </FieldSet>
      </Skeleton>
   );
}
