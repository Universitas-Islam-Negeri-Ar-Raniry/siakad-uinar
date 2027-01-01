import { useGetQuery } from "@/hooks/use-get-query";
import type { DosenPembimbingTa } from "@/lib/types/dosen_pembimbing_ta";
import { endpoint } from "../../../../utils";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { DataTable } from "@/components/data-table";
import { useIsOperator } from "@/lib/akses-operator";
import { defineColumns } from "@/lib/define-columns";
import DataTableAction from "@/components/data-table-action";
import type { Dispatch, SetStateAction } from "react";
import { Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "boneyard-js/react";

export default function Index({
   id_tugas_akhir,
   setDetailID,
   setOpenForms,
}: {
   id_tugas_akhir: string;
   setDetailID: Dispatch<SetStateAction<string>>;
   setOpenForms: Dispatch<SetStateAction<boolean>>;
}) {
   const { results, isLoading } = useGetQuery<DosenPembimbingTa>({
      endpoint: `${endpoint}/pembimbing`,
      usePagination: false,
      params: { id_tugas_akhir },
   });

   const isOperator = useIsOperator();

   const handleDelete = useDeleteMutation({
      url: `${endpoint}/pembimbing`,
      refetchQuery: [[`${endpoint}/pembimbing`]],
   });

   return (
      <Skeleton loading={isLoading} name="data_table">
         <DataTable
            className="mt-4"
            usePagination={false}
            columns={columns((id: string) => handleDelete.mutate(id), setDetailID, setOpenForms).slice(isOperator ? 1 : 0)}
            data={results}
            total={results.length}
         />
      </Skeleton>
   );
}

const columns = (
   onDelete: (id: string) => void,
   setDetailID: Dispatch<SetStateAction<string>>,
   setOpenForms: Dispatch<SetStateAction<boolean>>,
) =>
   defineColumns<DosenPembimbingTa>()([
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
                           setOpenForms(true);
                           setDetailID(id);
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
         header: "pembimbing ke",
         meta: { className: "text-center w-40" },
         accessorKey: "pembimbing_ke",
      },
      {
         header: "nip",
         accessorKey: "nip",
      },
      {
         header: "nama",
         accessorKey: "nama",
      },
   ]);
