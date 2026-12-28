import { withForm } from "@/hooks/form";
import { defaultValues, endpoint, type DetailProps, type SebaranKelasPengisianKRS } from "../../utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { Skeleton } from "boneyard-js/react";
import { DataTable } from "@/components/data-table";
import { useEffect } from "react";
import { defineColumns } from "@/lib/define-columns";
import { Checkbox } from "@/hooks/form/checkbox";
import { getNamaHari, joinNullable } from "@/lib/utils";
import type { StatusSemester } from "@/lib/types/status_semester";

export const FormDaftarKelas = withForm({
   defaultValues,
   props: {
      content: {} as DetailProps,
   },
   render: function Render({ form, content }) {
      const { content: contentDetail, isLoading } = useGetQueryDetail<{
         status_semester: StatusSemester;
         daftar_kelas: SebaranKelasPengisianKRS[];
      }>({
         endpoint: `${endpoint}/pengisian-kartu-rencana-studi/daftar-kelas`,
         params: {
            id_riwayat_pendidikan: String(content?.riwayat_pendidikan?.id),
            id_program_studi: String(content?.riwayat_pendidikan?.id_prodi),
            id_tahun_kurikulum: String(content?.riwayat_pendidikan?.id_tahun_kurikulum),
            id_sistem_kuliah: String(content?.riwayat_pendidikan?.id_sistem_kuliah),
         },
      });

      useEffect(() => {
         if (isLoading || !contentDetail) return;

         form.reset(
            {
               ...defaultValues,
               id_riwayat_pendidikan: String(content?.riwayat_pendidikan?.id),
               krs_detail:
                  contentDetail?.daftar_kelas?.map((item) => ({
                     ...item,
                     checked: false,
                  })) ?? [],
            },
            { keepDefaultValues: true },
         );

         return () => {};
      }, [content?.riwayat_pendidikan?.id, contentDetail, form, isLoading]);

      return (
         <Skeleton loading={isLoading} className="mt-4" name="data_table">
            <form.Field mode="array" name="krs_detail">
               {(field) => {
                  const value = field.state.value ?? [];

                  return (
                     <DataTable
                        usePagination={false}
                        total={value.length}
                        data={value}
                        columns={defineColumns<SebaranKelasPengisianKRS>()([
                           {
                              header: "",
                              cell: ({ row }) => {
                                 return (
                                    <form.AppField name={`krs_detail[${row.index}].checked`}>
                                       {(field) => (
                                          <div className="flex items-center justify-center h-6">
                                             <Checkbox
                                                checked={field.state.value === true}
                                                onCheckedChange={(checked) => field.handleChange(checked === true)}
                                             />
                                          </div>
                                       )}
                                    </form.AppField>
                                 );
                              },
                              meta: {
                                 className: "text-center w-10",
                              },
                           },
                           {
                              header: "kode mk",
                              accessorKey: "kelas_kuliah.matakuliah_kurikulum.matakuliah.kode",
                           },
                           {
                              header: "nama mk",
                              accessorKey: "kelas_kuliah.matakuliah_kurikulum.matakuliah.nama",
                           },
                           {
                              header: "sks",
                              accessorKey: "kelas_kuliah.matakuliah_kurikulum.matakuliah.sks",
                              meta: {
                                 className: "text-center",
                              },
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

                                 const tanggal = original.kelas_kuliah.kelas_kuliah_jadwal?.tanggal ?? "";
                                 const jam_mulai = original.kelas_kuliah.kelas_kuliah_jadwal?.jam_mulai ?? "";
                                 const jam_selesai = original.kelas_kuliah.kelas_kuliah_jadwal?.jam_selesai ?? "";

                                 if (tanggal) {
                                    return `${getNamaHari(tanggal)}, ${joinNullable(jam_mulai, jam_selesai)}`;
                                 }
                              },
                           },

                           {
                              header: "semester",
                              accessorKey: "kelas_kuliah.matakuliah_kurikulum.semester",
                              meta: {
                                 className: "text-center",
                              },
                           },
                           {
                              header: "kapasitas",
                              accessorKey: "kelas_kuliah.kapasitas",
                              meta: {
                                 className: "text-center",
                              },
                           },
                           {
                              header: "peserta",
                              accessorKey: "kelas_kuliah.terisi",
                              meta: {
                                 className: "text-center",
                              },
                           },
                        ])}
                     />
                  );
               }}
            </form.Field>
         </Skeleton>
      );
   },
});
