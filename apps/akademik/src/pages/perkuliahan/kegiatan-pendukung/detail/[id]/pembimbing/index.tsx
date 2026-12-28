import { DataTable } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { defineColumns } from "@/lib/define-columns";
import { refetchByMatcher } from "@/lib/utils";
import { endpoint } from "../../../utils";
import type { PembimbingKegiatanPendukung } from "@/lib/types/pembimbing_kegiatan_pendukung";
import { useGetQuery } from "@/hooks/use-get-query";
import type { Dispatch, SetStateAction } from "react";
import { Button } from "@/components/ui/button";
import { Edit } from "lucide-react";
import { Skeleton } from "boneyard-js/react";

export default function Pembimbing({
   id_kegiatan_pendukung,
   setDetailID,
   setOpenForms,
}: {
   id_kegiatan_pendukung: string;
   setDetailID: Dispatch<SetStateAction<string>>;
   setOpenForms: Dispatch<SetStateAction<boolean>>;
}) {
   const { results, isLoading } = useGetQuery<PembimbingKegiatanPendukung>({
      endpoint: `${endpoint}/pembimbing`,
      usePagination: false,
      params: { id_kegiatan_pendukung },
   });

   const handleDelete = useDeleteMutation({
      url: `${endpoint}/pembimbing`,
      onSuccessCallback: (res) => {
         const { success } = res;
         if (success) {
            refetchByMatcher(`${endpoint}/pembimbing`);
         }
      },
   });

   return (
      <Skeleton className="mt-4" loading={isLoading} name="data_table">
         <DataTable
            className="mt-4"
            usePagination={false}
            total={results.length ?? 0}
            data={results ?? []}
            columns={columns((id: string) => handleDelete.mutate(id), setDetailID, setOpenForms)}
         />
      </Skeleton>
   );
}

const columns = (
   onDelete: (id: string) => void,
   setDetailID: Dispatch<SetStateAction<string>>,
   setOpenForms: Dispatch<SetStateAction<boolean>>,
) =>
   defineColumns<PembimbingKegiatanPendukung>()([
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
                           setDetailID(id);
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
         header: "jenis pembimbing",
         accessorKey: "jenis_pembimbing.nama",
      },
      {
         header: "pembimbing",
         cell: ({ row }) => {
            const { original } = row;
            return (
               <>
                  {original.nama_pembimbing}
                  <br />
                  {original.nip_pembimbing}
               </>
            );
         },
      },
      {
         header: "no. telepon",
         accessorKey: "no_telepon",
      },
      {
         header: "email",
         accessorKey: "email",
      },
      {
         header: "pembimbing ke",
         meta: { className: "text-center" },
         accessorKey: "pembimbing_ke",
      },
   ]);
