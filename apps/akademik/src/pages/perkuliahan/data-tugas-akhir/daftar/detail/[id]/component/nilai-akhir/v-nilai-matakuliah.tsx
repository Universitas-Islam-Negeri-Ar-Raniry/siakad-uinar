import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { KrsDetail } from "@/lib/types/krs_detail";
import type { TugasAkhir } from "@/lib/types/tugas_akhir";
import { endpoint } from "../../../../utils";
import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { DataTable } from "@/components/data-table";
import { defineColumns } from "@/lib/define-columns";
import { StatusBadge } from "@/components/status-badge";
import { Skeleton } from "boneyard-js/react";

export default function ViewNilaiMatakuliah({ contentDetail }: { contentDetail: TugasAkhir }) {
   const { content: krs, isLoading } = useGetQueryDetail<KrsDetail>({
      endpoint: `${endpoint}/nilai-akhir/nilai-final`,
      params: {
         id_jenis_aktivitas_mahasiswa: String(contentDetail?.tahap_aturan_tugas_akhir?.aturan_tugas_akhir?.id_jenis_aktivitas_mahasiswa),
         id_riwayat_pendidikan: String(contentDetail?.id_riwayat_pendidikan),
         id_tahun_kurikulum: String(contentDetail?.riwayat_pendidikan?.id_tahun_kurikulum),
         id_program_studi: String(contentDetail?.riwayat_pendidikan?.id_prodi),
      },
   });

   return (
      <Skeleton loading={isLoading} name="data_table">
         <FieldSet className="mt-4">
            <FieldLegend>Nilai Mata Kuliah</FieldLegend>
            <FieldGroup>
               <DataTable usePagination={false} showTotal={false} columns={columns} data={[krs]} />
            </FieldGroup>
         </FieldSet>
      </Skeleton>
   );
}

const columns = defineColumns<KrsDetail>()([
   {
      header: "periode",
      accessorKey: "krs.periode.nama",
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
      meta: { className: "text-center" },
      accessorKey: "kelas_kuliah.matakuliah.sks",
   },
   {
      header: "nilai",
      meta: { className: "text-center" },
      accessorKey: "nilai_angka",
   },
   {
      header: "grade",
      meta: { className: "text-center" },
      accessorKey: "nilai_huruf",
   },
   {
      header: "lulus",
      meta: { className: "text-center" },
      cell: ({ row }) => {
         const { original } = row;
         return <StatusBadge status={original.is_lulus} />;
      },
   },
]);
