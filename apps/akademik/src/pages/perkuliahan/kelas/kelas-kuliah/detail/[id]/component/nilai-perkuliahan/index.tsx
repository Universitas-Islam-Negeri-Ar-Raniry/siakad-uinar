import { DataTable } from "@/components/data-table";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { defineColumns } from "@/lib/define-columns";
import type { KelasKuliah } from "@/lib/types/kelas_kuliah";
import type { KrsDetail } from "@/lib/types/krs_detail";
import type { RencanaEvaluasi } from "@/lib/types/rencana_evaluasi";
import type { Row } from "@tanstack/react-table";
import { Skeleton } from "boneyard-js/react";

export default function Index({ id, endpoint, contentOverview }: { id: string; endpoint: string; contentOverview: KelasKuliah }) {
   const { content, isLoading } = useGetQueryDetail<{
      krs_detail: KrsDetail[];
      rencana_evaluasi: RencanaEvaluasi[];
   }>({
      endpoint,
      params: {
         id_kelas_kuliah: String(id),
         id_periode: String(contentOverview.periode.id_periode),
         id_matakuliah: String(contentOverview.id_matakuliah),
         id_program_studi: String(contentOverview.id_program_studi),
         id_tahun_kurikulum: String(contentOverview.id_tahun_kurikulum),
      },
   });

   const headerUnsurNilai =
      content?.rencana_evaluasi?.map((item) => ({
         header: `${item.unsur_nilai.nama_singkat} (${item.bobot}%)`,
         meta: {
            className: "text-center",
            tooltip: item.unsur_nilai.nama,
         },
         cell: ({ row }: { row: Row<KrsDetail> }) => {
            const { original } = row;
            const nilaiDetail = original.nilai_detail as
               | { id_krs_detail: string; id_rencana_evaluasi: string; id_unsur_nilai: string; nilai: string }[]
               | undefined;

            return nilaiDetail?.find(
               (e) => e.id_krs_detail === original.id && e.id_rencana_evaluasi === item.id && e.id_unsur_nilai === item.id_unsur_nilai,
            )?.nilai;
         },
      })) ?? [];

   return (
      <Skeleton loading={isLoading} className="mt-4" name="data_table">
         <DataTable
            usePagination={false}
            className="mt-4"
            data={content?.krs_detail ?? []}
            total={content?.krs_detail?.length ?? 0}
            columns={defineColumns<KrsDetail>()([
               {
                  header: "no",
                  cell: ({ row }: { row: Row<KrsDetail> }) => {
                     return row.index + 1;
                  },
                  meta: {
                     className: "text-center",
                  },
               },
               {
                  header: "nim",
                  accessorKey: "krs.riwayat_pendidikan.nim",
               },
               {
                  header: "nim",
                  accessorKey: "krs.riwayat_pendidikan.mahasiswa.nama_mahasiswa",
               },
               {
                  header: "hadir (%)",
                  meta: {
                     className: "text-center",
                  },
               },
               ...headerUnsurNilai,
               {
                  header: "nilai",
                  meta: {
                     className: "text-center",
                  },
                  accessorKey: "nilai_angka",
               },
               {
                  header: "grade",
                  meta: {
                     className: "text-center",
                  },
                  accessorKey: "nilai_huruf",
               },
               {
                  header: "lulus",
                  meta: {
                     className: "text-center",
                  },
               },
            ])}
         />
      </Skeleton>
   );
}
