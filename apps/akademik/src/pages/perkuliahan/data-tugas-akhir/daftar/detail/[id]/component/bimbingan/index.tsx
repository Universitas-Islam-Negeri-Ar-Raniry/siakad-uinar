import { DataTable } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { defineColumns } from "@/lib/define-columns";
import type { KonsultasiBimbinganTa } from "@/lib/types/konsultasi_bimbingan_ta";
import { endpoint } from "../../../../utils";
import { useGetQuery } from "@/hooks/use-get-query";
import type { Dispatch, SetStateAction } from "react";
import { Button } from "@/components/ui/button";
import { Edit, Eye } from "lucide-react";
import { StatusIyaTidakBadge } from "@/components/status-iya-tidak-badge";
import { formatTanggalID } from "@/lib/utils";

export default function Bimbingan({
   id_tugas_akhir,
   setOpenForms,
   setDetailID,
   setOpenDetail,
}: {
   id_tugas_akhir: string;
   setOpenForms: Dispatch<SetStateAction<boolean>>;
   setOpenDetail: Dispatch<SetStateAction<boolean>>;
   setDetailID: Dispatch<SetStateAction<string>>;
}) {
   const { results, isLoading } = useGetQuery<KonsultasiBimbinganTa>({
      endpoint: `${endpoint}/bimbingan`,
      params: { id_tugas_akhir },
      usePagination: false,
   });

   const handleDelete = useDeleteMutation({
      url: `${endpoint}/bimbingan`,
      refetchQuery: [[`${endpoint}/bimbingan`]],
   });

   if (isLoading) {
      return <div>loading...</div>;
   }

   return (
      <DataTable
         className="mt-4"
         total={results.length ?? 0}
         columns={columns((id: string) => handleDelete.mutate(id), setOpenForms, setOpenDetail, setDetailID)}
         data={results ?? []}
      />
   );
}

const columns = (
   onDelete: (id: string) => void,
   setOpenForms: Dispatch<SetStateAction<boolean>>,
   setOpenDetail: Dispatch<SetStateAction<boolean>>,
   setDetailID: Dispatch<SetStateAction<string>>,
) =>
   defineColumns<KonsultasiBimbinganTa>()([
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
         header: "tanggal",
         cell: ({ row }) => {
            const { original } = row;
            return formatTanggalID(original?.tanggal_bimbingan);
         },
      },
      {
         header: "dosen pembimbing",
         accessorFn: (row) => {
            return [row?.dosen_pembimbing_ta?.nip, row?.dosen_pembimbing_ta?.nama].filter(Boolean).join(" - ");
         },
      },
      {
         header: "topik",
         accessorKey: "topik",
      },
      {
         header: "disetujui",
         meta: { className: "text-center" },
         cell: ({ row }) => {
            const { original } = row;
            return <StatusIyaTidakBadge status={original.disetujui} />;
         },
      },
   ]);
