import { DataTable } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { defineColumns } from "@/lib/define-columns";
import type { RincianKegiatanPendukung } from "@/lib/types/rincian_kegiatan_pendukung";
import { formatTanggalID, refetchByMatcher } from "@/lib/utils";
import { endpoint } from "../../../utils";
import type { Dispatch, SetStateAction } from "react";
import { Button } from "@/components/ui/button";
import { Edit, Eye } from "lucide-react";
import { useGetQuery } from "@/hooks/use-get-query";
import { Skeleton } from "boneyard-js/react";

export default function Index({
   setDetailID,
   setOpenForms,
   setOpenDetail,
   id_kegiatan_pendukung,
}: {
   setDetailID: Dispatch<SetStateAction<string>>;
   setOpenForms: Dispatch<SetStateAction<boolean>>;
   setOpenDetail: Dispatch<SetStateAction<boolean>>;
   id_kegiatan_pendukung: string;
}) {
   const { results, isLoading, total } = useGetQuery<RincianKegiatanPendukung>({
      endpoint: `${endpoint}/rincian-kegiatan`,
      params: { id_kegiatan_pendukung },
   });

   const handleDelete = useDeleteMutation({
      url: `${endpoint}/rincian-kegiatan`,
      onSuccessCallback: (res) => {
         const { success } = res;
         if (success) {
            refetchByMatcher(`${endpoint}/rincian-kegiatan`);
         }
      },
   });

   return (
      <Skeleton loading={isLoading} className="mt-4" name="data_table">
         <DataTable
            className="mt-4"
            total={total ?? 0}
            data={results ?? []}
            columns={columns((id: string) => handleDelete.mutate(id), setDetailID, setOpenForms, setOpenDetail)}
         />
      </Skeleton>
   );
}

const columns = (
   onDelete: (id: string) => void,
   setDetailID: Dispatch<SetStateAction<string>>,
   setOpenForms: Dispatch<SetStateAction<boolean>>,
   setOpenDetail: Dispatch<SetStateAction<boolean>>,
) =>
   defineColumns<RincianKegiatanPendukung>()([
      {
         header: "aksi",
         cell: ({ row }) => {
            const { original } = row;

            const id = String(original.id);

            return (
               <DataTableAction
                  id={id}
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
                  customDetailButton={
                     <Button
                        className="h-6"
                        onClick={() => {
                           setOpenDetail(true);
                           setDetailID(id);
                        }}
                        variant="outline"
                     >
                        <Eye />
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
         header: "tanggal kegiatan",
         cell: ({ row }) => {
            const { original } = row;
            return formatTanggalID(original.tanggal_kegiatan);
         },
      },
      {
         header: "pembimbing",
         cell: ({ row }) => {
            const { original } = row;
            return (
               <>
                  {original?.pembimbing_kegiatan_pendukung?.nama_pembimbing}
                  <br />
                  {original?.pembimbing_kegiatan_pendukung?.nip_pembimbing}
               </>
            );
         },
      },
      {
         header: "topik",
         accessorKey: "topik",
      },
   ]);
