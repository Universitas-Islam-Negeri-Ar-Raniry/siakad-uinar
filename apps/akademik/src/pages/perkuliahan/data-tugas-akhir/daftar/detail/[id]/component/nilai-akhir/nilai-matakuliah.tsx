import { DataTable } from "@/components/data-table";
import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { defineColumns } from "@/lib/define-columns";
import { appFormsValues, endpoint } from "../../../../utils";
import type { TugasAkhir } from "@/lib/types/tugas_akhir";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { KrsDetail } from "@/lib/types/krs_detail";
import { hitungNilaiAkhir } from "./helper";
import type { TahunKurikulum } from "@/lib/types/tahun_kurikulum";
import { StatusBadge } from "@/components/status-badge";
import { Skeleton } from "boneyard-js/react";

export const NilaiMatakuliah = withForm({
   defaultValues: appFormsValues,
   props: {
      contentDetail: {} as TugasAkhir,
      content: {} as TugasAkhir,
   },
   render: function Render({ form, contentDetail, content }) {
      const { content: krs, isLoading } = useGetQueryDetail<KrsDetail & { tahun_kurikulum: TahunKurikulum }>({
         endpoint: `${endpoint}/nilai-akhir/krs`,
         params: {
            id_jenis_aktivitas_mahasiswa: String(contentDetail?.tahap_aturan_tugas_akhir?.aturan_tugas_akhir?.id_jenis_aktivitas_mahasiswa),
            id_riwayat_pendidikan: String(contentDetail?.id_riwayat_pendidikan),
            id_tahun_kurikulum: String(contentDetail?.riwayat_pendidikan?.id_tahun_kurikulum),
            id_program_studi: String(contentDetail?.riwayat_pendidikan?.id_prodi),
         },
      });

      return (
         <Skeleton loading={isLoading} name="data_table">
            <form.Subscribe selector={(state) => state.values.nilai_akhir}>
               {(value) => {
                  const komponen = content.aturan_tugas_akhir.komponen_komposisi_nilai_ta;
                  const nilai_akhir = hitungNilaiAkhir(komponen, value);

                  return (
                     <FieldSet className="mt-4">
                        <FieldLegend>Nilai Mata Kuliah</FieldLegend>
                        <FieldGroup>
                           <DataTable
                              usePagination={false}
                              showTotal={false}
                              columns={columns(nilai_akhir, krs.tahun_kurikulum)}
                              data={[krs]}
                           />
                        </FieldGroup>
                     </FieldSet>
                  );
               }}
            </form.Subscribe>
         </Skeleton>
      );
   },
});

// Kosong saat data masih dimuat atau kurikulum prodi belum punya skala nilai.
const ambilSkalaNilai = (tahun_kurikulum?: TahunKurikulum) => tahun_kurikulum?.kurikulum_prodi?.[0]?.skala_nilai_kurikulum ?? [];

const columns = (nilai_akhir: number, tahun_kurikulum?: TahunKurikulum) =>
   defineColumns<KrsDetail>()([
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
         cell: () => {
            return nilai_akhir;
         },
      },
      {
         header: "grade",
         meta: { className: "text-center" },
         cell: () => {
            const skalaNilai = ambilSkalaNilai(tahun_kurikulum);

            const hasil = skalaNilai.find(({ nilai_bawah, nilai_atas }) => nilai_akhir >= nilai_bawah && nilai_akhir <= nilai_atas);

            const grade = hasil?.skala_nilai?.grade ?? null;

            // console.log({ bobot, grade });
            return grade;
         },
      },
      {
         header: "lulus",
         meta: { className: "text-center" },
         cell: () => {
            const skalaNilai = ambilSkalaNilai(tahun_kurikulum);

            const skalaDefault = skalaNilai.find(({ is_default }) => is_default === "IYA");

            const hasil = skalaNilai.find(({ nilai_bawah, nilai_atas }) => nilai_akhir >= nilai_bawah && nilai_akhir <= nilai_atas);

            const status = hasil && skalaDefault ? (hasil.bobot >= skalaDefault.bobot ? "LULUS" : "TIDAK_LULUS") : null;

            return <StatusBadge status={status} />;
         },
      },
   ]);
