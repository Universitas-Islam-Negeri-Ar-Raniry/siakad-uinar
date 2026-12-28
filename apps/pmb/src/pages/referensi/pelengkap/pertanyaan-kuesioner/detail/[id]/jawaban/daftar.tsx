import { DataTable } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { useGetQuery } from "@/hooks/use-get-query";
import { defineColumns } from "@/lib/define-columns";
import type { PilihanJawabanKuesionerPmb } from "@/lib/types/pilihan_jawaban_kuesioner_pmb";
import { refetchByMatcher } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { Edit, ListChecks } from "lucide-react";
import { jawabanEndpoint, labelPoin } from "../../../utils";

export default function DaftarPilihanJawaban({
   id_pertanyaan_kuesioner,
   onEdit,
}: {
   id_pertanyaan_kuesioner: string;
   onEdit: (id: string) => void;
}) {
   const { results, isLoading } = useGetQuery<PilihanJawabanKuesionerPmb>({
      endpoint: jawabanEndpoint,
      usePagination: false,
      params: { id_pertanyaan_kuesioner },
   });

   const handleDelete = useDeleteMutation({
      url: jawabanEndpoint,
      onSuccessCallback: ({ success }) => {
         if (success) refetchByMatcher(jawabanEndpoint);
      },
   });

   if (!isLoading && results.length === 0) {
      return (
         <Empty className="w-full border">
            <EmptyHeader>
               <EmptyMedia variant="icon">
                  <ListChecks />
               </EmptyMedia>
               <EmptyTitle>Belum ada pilihan jawaban</EmptyTitle>
               <EmptyDescription>Tambahkan pilihan jawaban melalui tombol Tambah Pilihan di kanan atas.</EmptyDescription>
            </EmptyHeader>
         </Empty>
      );
   }

   return (
      <Skeleton loading={isLoading} name="data_table">
         <DataTable
            usePagination={false}
            total={results.length}
            data={results}
            columns={columns((id: string) => handleDelete.mutate(id), onEdit)}
         />
      </Skeleton>
   );
}

const columns = (onDelete: (id: string) => void, onEdit: (id: string) => void) =>
   defineColumns<PilihanJawabanKuesionerPmb>()([
      {
         header: "aksi",
         accessorKey: "id",
         cell: ({ getValue }) => {
            const id = String(getValue());

            return (
               <DataTableAction
                  id={id}
                  url={jawabanEndpoint}
                  useDetail={false}
                  onDelete={onDelete}
                  customEditButton={
                     <Button className="h-6" variant="outline" onClick={() => onEdit(id)} aria-label="Ubah pilihan jawaban">
                        <Edit />
                     </Button>
                  }
               />
            );
         },
         meta: {
            className: "w-25 text-center",
         },
      },
      {
         header: "kode",
         accessorKey: "kode",
         cell: ({ getValue }) => <span className="font-mono text-sm">{String(getValue())}</span>,
         meta: {
            className: "w-32",
         },
      },
      {
         header: "pilihan jawaban",
         accessorKey: "nama",
      },
      {
         header: "poin",
         accessorKey: "poin",
         cell: ({ getValue }) => <span className="tabular-nums">{labelPoin(getValue() as number | string | null)}</span>,
         meta: {
            className: "w-24 text-center",
         },
      },
   ]);
