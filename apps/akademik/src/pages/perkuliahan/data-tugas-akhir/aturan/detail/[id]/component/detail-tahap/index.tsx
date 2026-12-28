import { DataTable } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { defineColumns } from "@/lib/define-columns";
import type { TahapAturanTugasAkhir } from "@/lib/types/tahap_aturan_tugas_akhir";
import { endpoint } from "../../../../utils";
import { useGetQuery } from "@/hooks/use-get-query";
import { StatusIyaTidakBadge } from "@/components/status-iya-tidak-badge";
import type { Dispatch, SetStateAction } from "react";
import { Button } from "@/components/ui/button";
import { Edit } from "lucide-react";

export default function Index({
   id_aturan_tugas_akhir,
   setOpenForms,
   setDetailID,
}: {
   id_aturan_tugas_akhir: string;
   setOpenForms: Dispatch<SetStateAction<boolean>>;
   setDetailID: Dispatch<SetStateAction<string>>;
}) {
   const handleDelete = useDeleteMutation({
      url: `${endpoint}/detail-tahap`,
      refetchQuery: [[`${endpoint}/detail-tahap`]],
   });

   const { results, isLoading } = useGetQuery<TahapAturanTugasAkhir>({
      endpoint: `${endpoint}/detail-tahap`,
      usePagination: false,
      params: { id_aturan_tugas_akhir },
   });

   if (isLoading) {
      return <div>loading...</div>;
   }

   return (
      <DataTable
         className="mt-4"
         usePagination={false}
         total={results.length ?? 0}
         data={results ?? []}
         columns={columns((id: string) => handleDelete.mutate(id), setOpenForms, setDetailID)}
      />
   );
}

const columns = (
   onDelete: (id: string) => void,
   setOpenForms: Dispatch<SetStateAction<boolean>>,
   setDetailID: Dispatch<SetStateAction<string>>,
) =>
   defineColumns<TahapAturanTugasAkhir>()([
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
         header: "urutan",
         meta: { className: "text-center w-20" },
         accessorKey: "urutan",
      },
      {
         header: "nama tahap",
         accessorKey: "tahap_tugas_akhir.nama",
      },
      {
         header: "ujian",
         cell: ({ row }) => {
            const { original } = row;
            return <StatusIyaTidakBadge status={original.apakah_ujian} />;
         },
      },
   ]);
