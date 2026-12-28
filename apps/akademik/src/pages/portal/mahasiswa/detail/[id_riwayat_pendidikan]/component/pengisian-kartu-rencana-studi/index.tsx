import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { endpoint, type DetailProps } from "../../utils";
import type { Krs } from "@/lib/types/krs";
import { Skeleton } from "boneyard-js/react";
import { DataTable } from "@/components/data-table";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { getNamaHari, joinNullable, refetchByMatcher } from "@/lib/utils";
import { defineColumns } from "@/lib/define-columns";
import type { KrsDetail } from "@/lib/types/krs_detail";
import DataTableAction from "@/components/data-table-action";
import { isNonEmptyArray } from "@tanstack/react-form";
import type { StatusKrs } from "@/lib/types/status_krs";

export default function Index({ content }: { content: DetailProps }) {
   const { content: contentDetail, isLoading } = useGetQueryDetail<Krs>({
      endpoint: `${endpoint}/pengisian-kartu-rencana-studi/krs-tersimpan`,
      params: {
         id_riwayat_pendidikan: String(content.riwayat_pendidikan.id),
      },
   });

   const handleDelete = useDeleteMutation({
      url: `${endpoint}/pengisian-kartu-rencana-studi`,
      onSuccessCallback: (res) => {
         if (res.success) {
            refetchByMatcher(`${endpoint}/pengisian-kartu-rencana-studi/krs-tersimpan`);
         }
      },
   });

   return (
      <Skeleton loading={isLoading} className="mt-4" name="data_table">
         <DataTable
            usePagination={false}
            total={contentDetail?.krs_detail?.length ?? 0}
            data={contentDetail?.krs_detail ?? []}
            columns={columns((id: string) => handleDelete.mutate(id), contentDetail?.status as StatusKrs)}
         />
      </Skeleton>
   );
}

const columns = (onDelete: (id: string) => void, status: StatusKrs) =>
   defineColumns<KrsDetail>()([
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
                  useEdit={false}
                  useDelete={status !== "DISETUJUI" || original?.status !== "DISETUJUI"}
               />
            );
         },
         meta: {
            className: "text-center w-20",
         },
      },
      {
         header: "kode mk",
         accessorKey: "kelas_kuliah.matakuliah.kode",
      },
      {
         header: "nama mk",
         accessorKey: "kelas_kuliah.matakuliah.nama",
      },
      {
         header: "sks",
         accessorKey: "kelas_kuliah.matakuliah.sks",
         meta: { className: "text-center" },
      },
      {
         header: "kelas",
         accessorKey: "kelas_kuliah.nama",
         meta: { className: "text-center" },
      },
      {
         header: "jadwal",
         cell: ({ row }) => {
            const { original } = row;

            const jadwal = original?.kelas_kuliah?.kelas_kuliah_jadwal ?? [];

            if (isNonEmptyArray(jadwal)) {
               return `${getNamaHari(jadwal[0].tanggal)}, ${joinNullable(String(jadwal[0].jam_mulai?.waktu), String(jadwal[0].jam_selesai?.waktu), jadwal[0].ruang_kuliah?.nama)}`;
            }
         },
      },
      {
         header: "semester",
         accessorKey: "kelas_kuliah.matakuliah_kurikulum.semester",
         meta: { className: "text-center" },
      },
   ]);
