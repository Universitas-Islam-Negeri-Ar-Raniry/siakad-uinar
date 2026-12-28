import { DataTable } from "@/components/data-table";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { TableCell, TableRow } from "@/components/ui/table";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { endpoint } from "../../utils";
import type { PemetaanCpmk } from "@/lib/types/pemetaan_cpmk";
import { defineColumns } from "@/lib/define-columns";
import DataTableAction from "@/components/data-table-action";
import { Separator } from "@/components/ui/separator";
import { sanitizeRichText } from "@/lib/sanitize";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { ManajemenCpl } from "@/lib/types/manajemen_cpl";
import type { Matakuliah } from "@/lib/types/matakuliah";
import type { Row } from "@tanstack/react-table";
import { Skeleton } from "boneyard-js/react";
import { isNotEmpty } from "@/lib/utils";

export default function Index({ content }: { content: Matakuliah & { periode_aktif: number } }) {
   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<{
      pemetaan_cpmk: PemetaanCpmk[];
      manajemen_cpl: ManajemenCpl[];
   }>({
      endpoint,
      id: "pemetaan-cpmk",
      params: {
         id_program_studi: String(content.id_program_studi),
         id_tahun_kurikulum: String(content.id_tahun_kurikulum),
         id_matakuliah: String(content.id),
      },
   });

   const columnsPemetaanCPMKCPL =
      contentDetail?.manajemen_cpl?.map((item) => ({
         header: item.kode,
         meta: {
            className: "text-center",
         },
         cell: ({ row }: { row: Row<PemetaanCpmk> }) => {
            const { original } = row;
            const nilai = original.pemetaan_cpmk_cpl.find(
               (e) => e.id_pemetaan_cpmk === original.id && e.id_manajemen_cpl === item.id,
            )?.nilai;

            return Number(nilai) > 0 ? nilai : "-";
         },
      })) ?? [];

   const columns = (onDelete: (id: string) => void) =>
      defineColumns<PemetaanCpmk>()([
         {
            header: "aksi",
            meta: { className: "text-center w-10" },
            cell: ({ row }) => {
               const { original } = row;

               const id = String(original.id);

               return <DataTableAction useDetail={false} useEdit={false} id={id} url={endpoint} onDelete={onDelete} />;
            },
         },
         {
            accessorKey: "kode",
            header: "kode cpmk",
            meta: {
               className: "text-center w-30",
            },
         },
         {
            header: "deskripsi",
            cell: ({ row }) => {
               const { original } = row;
               const deskripsi_en = original.deskripsi_en;

               return (
                  <>
                     <div dangerouslySetInnerHTML={{ __html: sanitizeRichText(original.deskripsi) }} />
                     {deskripsi_en && (
                        <>
                           <Separator className="mt-2" />
                           <div className="mt-2 italic" dangerouslySetInnerHTML={{ __html: sanitizeRichText(deskripsi_en) }} />
                        </>
                     )}
                  </>
               );
            },
         },
         {
            accessorKey: "target",
            header: "target",
            meta: {
               className: "text-center",
            },
         },
         {
            header: "cpmk -> cpl",
            meta: {
               className: "text-center min-w-40",
            },
            columns: columnsPemetaanCPMKCPL,
         },
         {
            accessorKey: "bobot",
            header: "bobot",
            meta: {
               className: "text-center",
            },
            cell: ({ getValue }) => {
               return `${getValue()}%`;
            },
         },
      ]);

   const handleDelete = useDeleteMutation({
      url: `${endpoint}/pemetaan-cpmk`,
      refetchQuery: [[`${endpoint}/pemetaan-cpmk`]],
   });

   return (
      <Skeleton loading={isLoadingDetail} className="mt-4" name="data_table">
         {isNotEmpty(contentDetail) && (
            <FieldSet className="mt-4">
               <FieldGroup className="gap-3">
                  <DataTable
                     columns={columns((id: string) => handleDelete.mutate(id))}
                     data={isNotEmpty(contentDetail) ? contentDetail.pemetaan_cpmk : []}
                     usePagination={false}
                     useTableFooter={true}
                     showTotal={false}
                     tableFooterNode={
                        <>
                           <TableRow>
                              <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center" colSpan={4}>
                                 Total Persentase CPMK
                              </TableCell>
                              {contentDetail?.manajemen_cpl?.map((item) => {
                                 const totalNilai = contentDetail.pemetaan_cpmk.reduce((total, cpmk) => {
                                    const nilai = cpmk.pemetaan_cpmk_cpl.find(
                                       (e) => e.id_pemetaan_cpmk === cpmk.id && e.id_manajemen_cpl === item.id,
                                    )?.nilai;

                                    return total + (Number(nilai) > 0 ? Number(nilai) : 0);
                                 }, 0);

                                 return (
                                    <TableCell key={item.id} className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                       {totalNilai}%
                                    </TableCell>
                                 );
                              })}
                              <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                 {contentDetail.pemetaan_cpmk.reduce((total, item) => total + Number(item?.bobot) || 0, 0) ?? 0}%
                              </TableCell>
                           </TableRow>
                        </>
                     }
                  />
               </FieldGroup>
            </FieldSet>
         )}
      </Skeleton>
   );
}
