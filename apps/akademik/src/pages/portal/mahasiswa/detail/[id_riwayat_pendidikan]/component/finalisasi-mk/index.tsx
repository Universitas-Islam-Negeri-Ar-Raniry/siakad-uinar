import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { endpoint, type DetailProps } from "../../utils";
import { defineColumns } from "@/lib/define-columns";
import { DataTable } from "@/components/data-table";
import { StatusIyaTidakBadge } from "@/components/status-iya-tidak-badge";
import { StatusLulusBadge } from "@/components/status-lulus-badge";
import { StatusMatakuliahKurikulumBadge } from "@/components/status-matakuliah-kurikulum-badge";
import { enumToLabel } from "@/lib/utils";
import type { LulusMatkul } from "@/lib/types/lulus_matkul";
import type { IyaTidak } from "@/lib/types/iya_tidak";
import type { StatusMkKurikulum } from "@/lib/types/status_mk_kurikulum";
import { Skeleton } from "boneyard-js/react";

type FinalisasiMK = {
   id?: number;
   is_lulus?: LulusMatkul;
   nilai_angka?: number;
   nilai_huruf?: number;
   transkrip?: IyaTidak;
   kelas_kuliah?: {
      matakuliah?: {
         kode: string;
         nama: string;
         sks: number;
         status: StatusMkKurikulum;
         semester: number;
      };
   };
   matakuliah_kurikulum?: {
      semester: number;
      status: StatusMkKurikulum;
      matakuliah: {
         kode: string;
         nama: string;
         sks: number;
      };
   };
   kode_mk_asal?: string;
   nama_mk_asal?: string;
   sks_mk_asal?: number;
   nilai_huruf_asal?: string;
   nilai_indeks?: number;
   nilai_bobot?: number;
};

const columns = (sumber: string) =>
   defineColumns<FinalisasiMK>()([
      {
         header: enumToLabel(sumber),
         columns: [
            {
               header: "no",
               meta: { className: "text-center" },
               cell: ({ row }) => {
                  return row.index + 1;
               },
            },
            {
               header: "kode mk",
               accessorKey: sumber === "krs" ? "kelas_kuliah.matakuliah.kode" : "matakuliah_kurikulum.matakuliah.kode",
            },
            {
               header: "nama mk",
               accessorKey: sumber === "krs" ? "kelas_kuliah.matakuliah.nama" : "matakuliah_kurikulum.matakuliah.nama",
            },
            {
               header: "sks",
               accessorKey: sumber === "krs" ? "kelas_kuliah.matakuliah.sks" : "matakuliah_kurikulum.matakuliah.sks",
               meta: { className: "text-center" },
            },
            {
               header: "sem",
               meta: { className: "text-center", tooltip: "Semester Mata Kuliah" },
               accessorKey: sumber === "krs" ? "kelas_kuliah.matakuliah.semester" : "matakuliah_kurikulum.semester",
            },
            {
               header: "w/p",
               meta: { className: "text-center" },
               cell: ({ row }) => {
                  const { original } = row;
                  return (
                     <StatusMatakuliahKurikulumBadge
                        status={sumber === "krs" ? original?.kelas_kuliah?.matakuliah?.status : original?.matakuliah_kurikulum?.status}
                     />
                  );
               },
            },
            {
               header: "grade",
               meta: { className: "text-center" },
               accessorKey: "nilai_huruf",
            },
            {
               header: "status",
               meta: { className: "text-center" },
               cell: ({ row }) => {
                  const { original } = row;
                  return <StatusLulusBadge status={sumber === "krs" ? original.is_lulus : "LULUS"} />;
               },
            },
            {
               header: "dipakai",
               meta: { className: "text-center" },
               cell: ({ row }) => {
                  const { original } = row;
                  return <StatusIyaTidakBadge status={original.transkrip} />;
               },
            },
         ],
      },
   ]);

export default function FinalisasiMK({ content }: { content: DetailProps }) {
   const { content: contentDetail, isLoading } = useGetQueryDetail<{
      krs_detail: FinalisasiMK[];
      matakuliah_konversi: FinalisasiMK[];
   }>({
      endpoint,
      id: "finalisasi-mk",
      params: {
         id_riwayat_pendidikan: String(content.riwayat_pendidikan.id),
         id_program_studi: String(content.riwayat_pendidikan.id_prodi),
         id_tahun_kurikulum: String(content.riwayat_pendidikan.id_tahun_kurikulum),
      },
   });

   return (
      <Skeleton loading={isLoading} name="data_table" className="mt-4">
         <DataTable
            className="mt-4"
            total={contentDetail?.krs_detail?.length ?? 0}
            data={contentDetail?.krs_detail ?? []}
            usePagination={false}
            columns={columns("krs")}
         />
         <DataTable
            className="mt-4"
            total={contentDetail?.matakuliah_konversi?.length ?? 0}
            data={contentDetail?.matakuliah_konversi ?? 0}
            usePagination={false}
            columns={columns("nilai_pindahan")}
         />
      </Skeleton>
   );
}
