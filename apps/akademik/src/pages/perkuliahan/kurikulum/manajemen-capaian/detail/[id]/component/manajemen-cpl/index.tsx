import { DataTable } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { useGetQuery } from "@/hooks/use-get-query";
import { defineColumns } from "@/lib/define-columns";
import type { ManajemenCapaian } from "@/lib/types/manajemen_capaian";
import type { ManajemenCpl } from "@/lib/types/manajemen_cpl";
import { refetchByMatcher } from "@/lib/utils";
import type { CellContext } from "@tanstack/react-table";
import { Skeleton } from "boneyard-js/react";
import { Edit } from "lucide-react";

export default function Index({
   content,
   setDetailID,
   endpoint,
   setOpenForms,
}: {
   endpoint: string;
   content: ManajemenCapaian;
   setDetailID?: (val: string) => void;
   setOpenForms?: (val: boolean) => void;
}) {
   const { isLoading, total, results } = useGetQuery<ManajemenCpl>({
      endpoint,
      params: { id_manajemen_capaian: String(content.id), id_tahun_kurikulum: String(content.id_tahun_kurikulum) },
      usePagination: false,
   });

   const handleDelete = useDeleteMutation({
      url: endpoint,
      onSuccessCallback: (res) => {
         if (res?.success) {
            refetchByMatcher(endpoint);
         }
      },
   });

   const columns = (onDelete: (id: string) => void) =>
      defineColumns<ManajemenCpl>()([
         {
            accessorKey: "id",
            cell: ({ getValue }: CellContext<ManajemenCpl, unknown>) => {
               return (
                  <DataTableAction
                     id={String(getValue())}
                     onDelete={onDelete}
                     useDetail={false}
                     customEditButton={
                        <Button
                           className="h-6"
                           variant="outline"
                           onClick={() => {
                              setDetailID?.(String(getValue()));
                              setOpenForms?.(true);
                           }}
                        >
                           <Edit />
                        </Button>
                     }
                  />
               );
            },
            meta: {
               className: "w-20 text-center",
            },
         },
         {
            accessorKey: "kode",
            header: "kode cpl",
            meta: {
               className: "w-30",
            },
         },
         {
            header: "deskripsi",
            cell: ({ row }) => {
               const { original } = row;
               const deskripsi_en = original.deskripsi_en;

               return (
                  <>
                     <div>{original.deskripsi}</div>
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
         {
            accessorKey: "target",
            header: "target",
            meta: {
               className: "text-center",
            },
         },
         {
            accessorKey: "kategori_cpl.nama",
            header: "kategori",
         },
      ]);

   return (
      <Skeleton loading={isLoading} className="mt-4" name="data_table">
         <FieldSet className="mt-4">
            <FieldGroup className="gap-3">
               <DataTable
                  usePagination={false}
                  total={total}
                  columns={columns((id: string) => handleDelete.mutate(id))}
                  data={results ?? []}
               />
            </FieldGroup>
         </FieldSet>
      </Skeleton>
   );
}
