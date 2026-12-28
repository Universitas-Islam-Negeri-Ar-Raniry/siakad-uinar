import { DataTable } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { TableCell, TableRow } from "@/components/ui/table";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { defineColumns } from "@/lib/define-columns";
import type { Matakuliah } from "@/lib/types/matakuliah";
import type { PemetaanCpmk } from "@/lib/types/pemetaan_cpmk";
import type { RencanaEvaluasi } from "@/lib/types/rencana_evaluasi";
import { isNotEmpty, joinNullable, refetchByMatcher } from "@/lib/utils";
import type { CellContext } from "@tanstack/react-table";
import { endpoint } from "../../utils";
import { Skeleton } from "boneyard-js/react";

export default function Index({ content }: { content: Matakuliah & { periode_aktif: number } }) {
   const { isLoading: isLoadingDetail, content: contentDetail } = useGetQueryDetail<{
      rencana_evaluasi: RencanaEvaluasi[];
      pemetaan_cpmk: PemetaanCpmk[];
   }>({
      endpoint,
      id: "rencana-evaluasi",
      params: {
         id_matakuliah: String(content.id),
         id_tahun_kurikulum: String(content.id_tahun_kurikulum),
         id_program_studi: String(content.id_program_studi),
         id_periode: String(content.periode_aktif),
      },
   });

   const handleDelete = useDeleteMutation({
      url: endpoint,
      onSuccessCallback: (res) => {
         const { success } = res;
         if (success) {
            refetchByMatcher(endpoint);
         }
      },
   });

   return (
      <Skeleton loading={isLoadingDetail} className="mt-4" name="data_table">
         <FieldSet className="mt-4">
            <FieldGroup className="gap-3">
               <DataTable
                  usePagination={false}
                  total={isNotEmpty(contentDetail) ? contentDetail?.rencana_evaluasi?.length : 0}
                  columns={columns((id: string) => handleDelete.mutate(id), contentDetail)}
                  data={isNotEmpty(contentDetail) ? contentDetail?.rencana_evaluasi : []}
                  useTableFooter={true}
                  tableFooterNode={
                     isNotEmpty(contentDetail) && (
                        <TableRow>
                           <TableCell
                              className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center"
                              colSpan={contentDetail.pemetaan_cpmk.length + 2}
                           >
                              Total Persentase Komponen Evaluasi
                           </TableCell>
                           <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                              {contentDetail?.rencana_evaluasi?.reduce((total, item) => total + (Number(item.bobot) || 0), 0)}%
                           </TableCell>
                           <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center" />
                        </TableRow>
                     )
                  }
               />
            </FieldGroup>
         </FieldSet>
      </Skeleton>
   );
}

const columns = (
   onDelete: (id: string) => void,
   contentDetail: {
      rencana_evaluasi: RencanaEvaluasi[];
      pemetaan_cpmk: PemetaanCpmk[];
   },
) =>
   defineColumns<RencanaEvaluasi>()([
      {
         accessorKey: "id",
         cell: ({ getValue }: CellContext<RencanaEvaluasi, unknown>) => {
            return <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} useDetail={false} useEdit={false} />;
         },
         meta: {
            className: "text-center",
         },
      },
      {
         header: "unsur nilai",
         cell: ({ row }) => {
            const { original } = row;
            return joinNullable(original.unsur_nilai.nama, original.unsur_nilai.metode_evaluasi?.nama);
         },
      },
      ...(contentDetail?.pemetaan_cpmk?.map((item) => ({
         header: item.kode,
         meta: {
            tooltip: item.deskripsi,
            className: "text-center",
         },
         cell: ({ row }: CellContext<RencanaEvaluasi, unknown>) => {
            const { original } = row;
            const nilai =
               original.rencana_evaluasi_cpmk.find((e) => e.id_rencana_evaluasi === original.id && e.id_pemetaan_cpmk === item.id)?.nilai ??
               0;

            return nilai > 0 ? nilai : "-";
         },
      })) ?? []),
      {
         header: "bobot",
         accessorKey: "bobot",
         meta: {
            className: "text-center",
         },
      },
      {
         header: "syarat lulus",
         accessorKey: "syarat_lulus_evaluasi.nama",
      },
   ]);
