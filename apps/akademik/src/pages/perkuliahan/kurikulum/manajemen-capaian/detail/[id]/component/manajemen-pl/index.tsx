import { FieldGroup, FieldSet } from "@/components/ui/field";
import type { ManajemenCapaian } from "@/lib/types/manajemen_capaian";
import { DataTable } from "@/components/data-table";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { defineColumns } from "@/lib/define-columns";
import type { CellContext } from "@tanstack/react-table";
import type { ManajemenPl } from "@/lib/types/manajemen_pl";
import DataTableAction from "@/components/data-table-action";
import { useGetQuery } from "@/hooks/use-get-query";
import { sanitizeRichText } from "@/lib/sanitize";
import { Separator } from "@/components/ui/separator";
import { refetchByMatcher } from "@/lib/utils";
import { Button } from "@/components/ui/button";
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
   const { isLoading, total, results } = useGetQuery<ManajemenPl>({
      endpoint,
      params: { id_manajemen_capaian: String(content.id), id_tahun_kurikulum: String(content.id_tahun_kurikulum) },
      usePagination: false,
   });

   const handleDelete = useDeleteMutation({
      url: endpoint,
      onSuccessCallback: (res) => {
         if (res?.success) {
            refetchByMatcher(`${endpoint}`);
         }
      },
   });

   const columns = (onDelete: (id: string) => void) =>
      defineColumns<ManajemenPl>()([
         {
            accessorKey: "id",
            cell: ({ getValue }: CellContext<ManajemenPl, unknown>) => {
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
               className: "text-center",
            },
         },
         {
            accessorKey: "kode",
            header: "kode pl",
            meta: {
               className: "w-30",
            },
         },
         {
            accessorKey: "profil_lulusan",
            header: "profil lulusan",
         },
         {
            header: "deskripsi profil lulusan",
            cell: ({ row }) => {
               const { original } = row;
               const deskripsi_en = original.deskripsi_en;

               return (
                  <>
                     <div dangerouslySetInnerHTML={{ __html: sanitizeRichText(original.deskripsi) }} />
                     {deskripsi_en && (
                        <>
                           <Separator className="mt-2" />
                           <div className="mt-2 italic" dangerouslySetInnerHTML={{ __html: sanitizeRichText(original.deskripsi_en) }} />
                        </>
                     )}
                  </>
               );
            },
         },
         {
            header: "profesi lulusan",
            cell: ({ row }) => {
               const { original } = row;
               return <div dangerouslySetInnerHTML={{ __html: sanitizeRichText(original.profesi_lulusan) }} />;
            },
         },
      ]);

   if (isLoading) {
      return <div>loading...</div>;
   }

   return (
      <FieldSet className="mt-4">
         <FieldGroup className="gap-3">
            <DataTable total={total} columns={columns((id: string) => handleDelete.mutate(id))} data={results ?? []} />
         </FieldGroup>
      </FieldSet>
   );
}
