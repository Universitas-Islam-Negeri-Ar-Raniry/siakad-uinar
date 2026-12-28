import { DataTable } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { defineColumns } from "@/lib/define-columns";
import type { TahapAturanProposal } from "@/lib/types/tahap_aturan_proposal";
import { Check, Edit, X } from "lucide-react";
import { endpoint } from "../../../../utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { refetchByMatcher } from "@/lib/utils";

const columns = (onDelete: (id: string) => void, setOpenForms: (val: boolean) => void, setIDEdit: (id: string) => void) =>
   defineColumns<TahapAturanProposal>()([
      {
         header: "aksi",
         cell: ({ row }) => {
            const { original } = row;

            const id = String(original.id);

            return (
               <DataTableAction
                  id={id}
                  useDetail={false}
                  onDelete={onDelete}
                  customEditButton={
                     <Button
                        className="h-6"
                        variant="outline"
                        onClick={() => {
                           setIDEdit(id);
                           setOpenForms(true);
                        }}
                     >
                        <Edit />
                     </Button>
                  }
               />
            );
         },
         meta: {
            className: "text-center w-20",
         },
      },
      {
         header: "nama tahapan",
         accessorKey: "tahap_proposal.nama",
      },
      {
         header: "ujian",
         cell: ({ row }) => {
            const { original } = row;
            return original.ujian === "IYA" ? (
               <Badge variant="default" className="bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-100">
                  <Check className="text-emerald-600" />
                  Ujian
               </Badge>
            ) : (
               <Badge variant="secondary" className="text-muted-foreground">
                  <X className="text-red-500" />
                  Tidak Ujian
               </Badge>
            );
         },
         meta: {
            className: "text-center w-45",
         },
      },
   ]);

export default function Index({
   id_aturan_proposal,
   setOpenForms,
   setIDEdit,
}: {
   id_aturan_proposal: string;
   setOpenForms: (val: boolean) => void;
   setIDEdit: (id: string) => void;
}) {
   const { content, isLoading } = useGetQueryDetail<TahapAturanProposal[]>({
      endpoint: `${endpoint}/detail-tahap`,
      params: {
         id_aturan_proposal,
      },
   });

   const handleDelete = useDeleteMutation({
      url: `${endpoint}/detail-tahap`,
      params: { id_aturan_proposal },
      onSuccessCallback: (res) => {
         const { success } = res;
         if (success) {
            refetchByMatcher(`${endpoint}/detail-tahap`);
         }
      },
   });

   if (isLoading) {
      return <div>loading...</div>;
   }

   return (
      <DataTable
         className="mt-4"
         usePagination={false}
         columns={columns((id: string) => handleDelete.mutate(id), setOpenForms, setIDEdit)}
         data={content ?? []}
      />
   );
}
