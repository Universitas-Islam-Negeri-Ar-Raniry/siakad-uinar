import { endpoint, type DetailProps } from "../../utils";
import { useGetQuery } from "@/hooks/use-get-query";
import { DataTable } from "@/components/data-table";
import { defineColumns } from "@/lib/define-columns";
import { StatusMatakuliahKurikulumBadge } from "@/components/status-matakuliah-kurikulum-badge";
import { StatusLulusBadge } from "@/components/status-lulus-badge";
import _ from "lodash";
import { Skeleton } from "boneyard-js/react";

const columns = (semester: string) =>
   defineColumns<{
      kode_mk_tempuh: string;
      nama_mk_tempuh: string;
      sks_mk_tempuh: string;
      sem_mk_tempuh: string;
      grade_mk_tempuh: string;
      is_lulus: "LULUS" | "TIDAK_LULUS" | "" | null | undefined;
      keterangan: string;
      kode_mk_kurikulum: string;
      nama_mk_kurikulum: string;
      sks_mk_kurikulum: string;
      status_mk_kurikulum: "WAJIB" | "PILIHAN" | "" | null | undefined;
   }>()([
      {
         header: `Semester ${semester}`,
         meta: { className: "text-center bg-cyan-50" },
         columns: [
            {
               header: "no",
               meta: { className: "text-center" },
               cell: ({ row }) => row.index + 1,
            },
            {
               header: "mata kuliah di tempuh",
               meta: { className: "text-center" },
               columns: [
                  {
                     header: "kode mk",
                     accessorKey: "kode_mk_tempuh",
                     meta: { bodyRowClassName: "bg-cyan-50" },
                  },
                  {
                     header: "nama mk",
                     accessorKey: "nama_mk_tempuh",
                     meta: { bodyRowClassName: "bg-cyan-50" },
                  },
                  {
                     header: "sem.",
                     meta: { className: "text-center", tooltip: "Semester Mata Kuliah", bodyRowClassName: "bg-cyan-50" },
                     accessorKey: "sem_mk_tempuh",
                  },
                  {
                     header: "sks",
                     meta: { className: "text-center", bodyRowClassName: "bg-cyan-50" },
                     accessorKey: "sks_mk_tempuh",
                  },
                  {
                     header: "grade",
                     meta: { className: "text-center", bodyRowClassName: "bg-cyan-50" },
                     accessorKey: "grade_mk_tempuh",
                  },
                  {
                     header: "keterangan",
                     accessorKey: "keterangan",
                     meta: { bodyRowClassName: "bg-cyan-50" },
                  },
               ],
            },
            {
               header: "mata kuliah kurikulum",
               meta: { className: "text-center" },
               columns: [
                  {
                     header: "kode mk",
                     accessorKey: "kode_mk_kurikulum",
                  },
                  {
                     header: "nama mk",
                     accessorKey: "nama_mk_kurikulum",
                  },
                  {
                     header: "w/p",
                     meta: { className: "text-center", tooltip: "Wajib/Pilihan" },
                     cell: ({ row }) => {
                        const { original } = row;
                        return <StatusMatakuliahKurikulumBadge status={original.status_mk_kurikulum} />;
                     },
                  },
                  {
                     header: "sks",
                     meta: { className: "text-center" },
                     accessorKey: "sks_mk_kurikulum",
                  },
                  {
                     header: "lulus",
                     meta: { className: "text-center" },
                     cell: ({ row }) => {
                        const { original } = row;
                        return <StatusLulusBadge status={original.is_lulus} />;
                     },
                  },
               ],
            },
         ],
      },
   ]);

export default function Index({ content }: { content: DetailProps }) {
   const { results: contentDetail, isLoading } = useGetQuery<{
      kode_mk_tempuh: string;
      nama_mk_tempuh: string;
      sks_mk_tempuh: string;
      sem_mk_tempuh: string;
      grade_mk_tempuh: string;
      is_lulus: "LULUS" | "TIDAK_LULUS" | "" | null | undefined;
      keterangan: string;
      kode_mk_kurikulum: string;
      nama_mk_kurikulum: string;
      sks_mk_kurikulum: string;
      status_mk_kurikulum: "WAJIB" | "PILIHAN" | "" | null | undefined;
   }>({
      endpoint: `${endpoint}/kurikulum-mahasiswa`,
      params: {
         id_program_studi: String(content.riwayat_pendidikan.id_prodi),
         id_tahun_kurikulum: String(content.riwayat_pendidikan.id_tahun_kurikulum),
         id_riwayat_pendidikan: String(content.riwayat_pendidikan.id),
      },
      usePagination: false,
   });

   const grouped = _.groupBy(contentDetail, "semester");

   return (
      <Skeleton loading={isLoading} name="data_table" className="mt-4">
         {Object.keys(grouped).map((semester) => {
            return (
               <DataTable
                  className="mt-4"
                  usePagination={false}
                  data={grouped[semester] ?? []}
                  total={grouped[semester].length ?? 0}
                  columns={columns(semester)}
                  key={semester}
               />
            );
         })}
      </Skeleton>
   );
}
