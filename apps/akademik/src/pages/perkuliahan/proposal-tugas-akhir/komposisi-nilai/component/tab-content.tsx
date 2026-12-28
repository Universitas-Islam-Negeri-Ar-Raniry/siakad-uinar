import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { endpoint, type ContentOptions } from "../utils";
import type { KomposisiNilaiProposal } from "@/lib/types/komposisi_nilai_proposal";
import { DataTable } from "@/components/data-table";
import { defineColumns } from "@/lib/define-columns";
import DataTableAction from "@/components/data-table-action";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { isNotEmpty, refetchByMatcher } from "@/lib/utils";
import { TableCell, TableRow } from "@/components/ui/table";
import { Skeleton } from "boneyard-js/react";

const columns = (onDelete: (id: string) => void) =>
   defineColumns<KomposisiNilaiProposal>()([
      {
         header: "aksi",
         cell: ({ row }) => {
            const { original } = row;

            const id = String(original.id);

            return <DataTableAction url={endpoint} id={id} useDetail={false} onDelete={onDelete} useEdit={false} />;
         },
         meta: {
            className: "text-center w-20",
         },
      },
      {
         header: "nama",
         accessorKey: "unsur_nilai_proposal.nama",
      },
      {
         header: "persentase",
         cell: ({ row }) => {
            const { original } = row;
            return `${original.persentase}%`;
         },
         meta: {
            className: "text-center w-20",
         },
      },
   ]);

export default function TabContent({ contentOptions, tabActive }: { contentOptions: ContentOptions; tabActive: string }) {
   const IDTingkatPend = contentOptions?.tingkat_pend.map((item) => item.id);

   const { content, isLoading } = useGetQueryDetail<KomposisiNilaiProposal[]>({
      endpoint,
      params: { id_tingkat_pend: IDTingkatPend.join(",") },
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

   const filteredData = isNotEmpty(content) ? content?.filter((e) => String(e.id_tingkat_pend) === tabActive) : [];
   const totalPersentase = filteredData?.reduce((sum, item) => sum + (Number(item.persentase) || 0), 0) ?? 0;

   return (
      <Skeleton loading={isLoading} name="data_table">
         <DataTable
            showTotal={false}
            usePagination={false}
            columns={columns((id: string) => handleDelete.mutate(id))}
            data={filteredData}
            useTableFooter={true}
            tableFooterNode={
               <TableRow className="tracking-wider bg-muted/30 uppercase">
                  <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words" />
                  <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words">Total</TableCell>
                  <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">{totalPersentase}%</TableCell>
               </TableRow>
            }
         />
      </Skeleton>
   );
}
