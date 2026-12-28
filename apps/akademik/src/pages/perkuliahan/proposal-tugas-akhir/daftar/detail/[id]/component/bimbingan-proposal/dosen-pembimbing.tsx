import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { endpoint, type TabsMenuDetailValue } from "../../../../utils";
import type { ProposalTugasAkhir } from "@/lib/types/proposal_tugas_akhir";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { PembimbingProposal } from "@/lib/types/pembimbing_proposal";
import { DataTable } from "@/components/data-table";
import { defineColumns } from "@/lib/define-columns";
import DataTableAction from "@/components/data-table-action";
import { Skeleton } from "boneyard-js/react";

const columns = defineColumns<PembimbingProposal>()([
   {
      header: "aksi",
      cell: ({ row }) => {
         const { original } = row;

         const id = String(original.id);

         return <DataTableAction url={endpoint} id={id} useDetail={false} useDelete={false} />;
      },
      meta: {
         className: "text-center w-20",
      },
   },
   {
      header: "ke.",
      accessorKey: "pembiming_ke",
      meta: { className: "text-center w-20" },
   },
   {
      header: "nip dosen",
      accessorKey: "nip_dosen",
   },
   {
      header: "nama",
      accessorKey: "nama_dosen",
   },
]);

export default function DosenPembimbing({ content, tabActive }: { content: ProposalTugasAkhir; tabActive: TabsMenuDetailValue }) {
   const { content: contentDetail, isLoading } = useGetQueryDetail<PembimbingProposal[]>({
      endpoint: `${endpoint}/${tabActive}`,
      params: {
         id_proposal_tugas_akhir: String(content.id),
      },
   });

   return (
      <Skeleton loading={isLoading} className="mt-4" name="data_table">
         <FieldSet className="mt-4">
            <FieldLegend>Dosen Pembimbing</FieldLegend>
            <FieldGroup className="gap-3">
               <DataTable usePagination={false} total={contentDetail.length} columns={columns} data={contentDetail} />
            </FieldGroup>
         </FieldSet>
      </Skeleton>
   );
}
