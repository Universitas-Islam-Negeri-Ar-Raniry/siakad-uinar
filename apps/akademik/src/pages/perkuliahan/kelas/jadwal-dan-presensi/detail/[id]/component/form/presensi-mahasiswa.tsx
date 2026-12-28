import { useEffect } from "react";
import { withForm } from "@/hooks/form";
import { defaultValues, endpoint, type ContentOptions, type PresensiMahasiswaForm } from "../../../../utils";
import type { KelasKuliahJadwal } from "@/lib/types/kelas_kuliah_jadwal";
import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { DataTable } from "@/components/data-table";
import { defineColumns } from "@/lib/define-columns";
import { mapPresensiMahasiswaToFormValues } from "@/lib/types/presensi_mahasiswa";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { Skeleton } from "boneyard-js/react";
import { useSelectOptions } from "@/lib/utils";

export const FormPresensiMahasiswa = withForm({
   defaultValues,
   props: {
      content: {} as KelasKuliahJadwal,
   },
   render: function Render({ form, content }) {
      const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
         endpoint,
         id: "form-options",
      });

      const optionsStatusHadir = useSelectOptions(contentOptions?.status_hadir ?? [], "id", "kode");

      useEffect(() => {
         form.reset(
            {
               ...defaultValues,
               id_kelas_kuliah_jadwal: String(content?.id),
               presensi_mahasiswa:
                  content?.kelas_kuliah?.krs_detail?.map((item) => {
                     const id_status_hadir = content.presensi_mahasiswa.find(
                        (e) => e.id_riwayat_pendidikan === item.krs.id_riwayat_pendidikan,
                     )?.id_status_hadir;

                     return {
                        ...mapPresensiMahasiswaToFormValues({
                           id_riwayat_pendidikan: item?.krs?.id_riwayat_pendidikan,
                           id_kelas_kuliah_jadwal: content?.id,
                           id_status_hadir: id_status_hadir
                              ? id_status_hadir
                              : optionsStatusHadir.find((e) => e.terhitung_hadir === "IYA")?.id,
                        }),
                        nim: String(item?.krs?.riwayat_pendidikan?.nim),
                        nama_mahasiswa: String(item?.krs?.riwayat_pendidikan?.mahasiswa?.nama_mahasiswa),
                        angkatan: String(item?.krs?.riwayat_pendidikan?.angkatan),
                     };
                  }) ?? [],
            },
            { keepDefaultValues: true },
         );
      }, [form, content, optionsStatusHadir]);

      return (
         <Skeleton loading={isLoadingOptions} className="mt-4" name="perkuliahan_kelas_jadwal_dan_presensi_detail_presensi_mahasiswa">
            <form.Field mode="array" name="presensi_mahasiswa">
               {(field) => {
                  const value = field.state.value ?? [];

                  return (
                     <FieldSet className="mt-4">
                        <FieldLegend>Presensi Mahasiswa</FieldLegend>
                        <FieldGroup>
                           <DataTable
                              usePagination={false}
                              showTotal={false}
                              columns={defineColumns<PresensiMahasiswaForm>()([
                                 {
                                    header: "no",
                                    meta: { className: "text-center w-20" },
                                    cell: ({ row }) => row.index + 1,
                                 },
                                 {
                                    header: "nim",
                                    accessorKey: "nim",
                                 },
                                 {
                                    header: "nama mahasiswa",
                                    accessorKey: "nama_mahasiswa",
                                 },
                                 {
                                    header: "angkatan",
                                    meta: { className: "text-center" },
                                    accessorKey: "angkatan",
                                 },
                                 {
                                    header: "status",
                                    meta: { className: "text-center" },
                                    cell: ({ row }) => {
                                       return (
                                          <form.AppField name={`presensi_mahasiswa[${row.index}].id_status_hadir`}>
                                             {(subField) => <subField.ToggleGroup options={optionsStatusHadir} />}
                                          </form.AppField>
                                       );
                                    },
                                 },
                              ])}
                              data={value}
                           />
                        </FieldGroup>
                     </FieldSet>
                  );
               }}
            </form.Field>
         </Skeleton>
      );
   },
});
