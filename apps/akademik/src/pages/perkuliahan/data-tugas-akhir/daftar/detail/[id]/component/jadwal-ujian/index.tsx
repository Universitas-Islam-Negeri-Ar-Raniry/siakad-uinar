import { useGetQuery } from "@/hooks/use-get-query";
import { endpoint } from "../../../../utils";
import type { TugasAkhir } from "@/lib/types/tugas_akhir";
import type { JadwalUjianTa } from "@/lib/types/jadwal_ujian_ta";
import { DataTable } from "@/components/data-table";
import { defineColumns } from "@/lib/define-columns";
import DataTableAction from "@/components/data-table-action";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { formatTanggalID } from "@/lib/utils";
import { StatusIyaTidakBadge } from "@/components/status-iya-tidak-badge";
import { ModaPelaksanaanBadge } from "@/components/moda-pelaksanaan-badge";
import type { Dispatch, SetStateAction } from "react";
import { Button } from "@/components/ui/button";
import { Edit, Eye } from "lucide-react";
import { Skeleton } from "boneyard-js/react";

export default function Index({
   contentDetail,
   setOpenDetail,
   setOpenForms,
   setDetailID,
}: {
   contentDetail: TugasAkhir;
   setOpenDetail: Dispatch<SetStateAction<boolean>>;
   setOpenForms: Dispatch<SetStateAction<boolean>>;
   setDetailID: Dispatch<SetStateAction<string>>;
}) {
   const { results, isLoading } = useGetQuery<JadwalUjianTa>({
      endpoint: `${endpoint}/jadwal-ujian`,
      usePagination: false,
      params: {
         id_tugas_akhir: String(contentDetail?.id),
      },
   });

   const handleDelete = useDeleteMutation({
      url: `${endpoint}/jadwal-ujian`,
      refetchQuery: [[`${endpoint}/jadwal-ujian/${String(contentDetail?.id)}`]],
   });

   return (
      <Skeleton loading={isLoading} name="data_table">
         <DataTable
            className="mt-4"
            usePagination={false}
            data={results ?? []}
            total={results?.length ?? 0}
            columns={columns((id: string) => handleDelete.mutate(id), setOpenDetail, setDetailID, setOpenForms)}
         />
      </Skeleton>
   );
}

const columns = (
   onDelete: (id: string) => void,
   setOpenDetail: Dispatch<SetStateAction<boolean>>,
   setDetailID: Dispatch<SetStateAction<string>>,
   setOpenForms: Dispatch<SetStateAction<boolean>>,
) =>
   defineColumns<JadwalUjianTa>()([
      {
         header: "aksi",
         cell: ({ row }) => {
            const { original } = row;

            const id = String(original.id);

            return (
               <DataTableAction
                  url={endpoint}
                  id={id}
                  onDelete={onDelete}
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
         header: "ujian",
         accessorKey: "tahap_aturan_tugas_akhir.tahap_tugas_akhir.nama",
      },
      {
         header: "tanggal ujian",
         cell: ({ row }) => {
            const { original } = row;
            return formatTanggalID(original?.tanggal_ujian);
         },
      },
      {
         header: "jenis ruangan",
         meta: { className: "text-center" },
         cell: ({ row }) => {
            const { original } = row;
            return <ModaPelaksanaanBadge moda={original?.jenis_ruangan} />;
         },
      },
      {
         header: "mulai",
         accessorKey: "jam_mulai.waktu",
         meta: { className: "text-center" },
      },
      {
         header: "selesai",
         accessorKey: "jam_selesai.waktu",
         meta: { className: "text-center" },
      },
      {
         header: "ulang",
         meta: { className: "text-center" },
         cell: ({ row }) => {
            const { original } = row;
            return <StatusIyaTidakBadge status={original?.mengulang} />;
         },
      },
   ]);
