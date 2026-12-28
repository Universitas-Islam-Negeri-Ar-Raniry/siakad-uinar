import { FieldGroup, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { defaultValues, endpoint, type SuntingKRSKelasKuliah } from "../../utils";
import type { StatusSemester } from "@/lib/types/status_semester";
import { useGetQuery } from "@/hooks/use-get-query";
import { useEffect, useState } from "react";
import { getNamaHari, joinNullable, useSelectOptions } from "@/lib/utils";
import { getFieldError } from "@/hooks/get-field-error";
import { mapKelasKuliahToFormValues, type KelasKuliah } from "@/lib/types/kelas_kuliah";
import { DataTable } from "@/components/data-table";
import { defineColumns } from "@/lib/define-columns";
import { mapMatakuliahToFormValues } from "@/lib/types/matakuliah";
import { mapKelasKuliahJadwalToFormValues } from "@/lib/types/kelas_kuliah_jadwal";
import { mapSlotWaktuToFormValues } from "@/lib/types/slot_waktu";
import { Skeleton } from "boneyard-js/react";

export const FormsSuntigKRS = withForm({
   defaultValues,
   props: {
      id_riwayat_pendidikan: "" as string,
   },
   render: function Render({ form, id_riwayat_pendidikan }) {
      const [id_semester, setId_semester] = useState<string | null>(null);

      const { results: daftarStatusSemester, isLoading: isLoadingStatusSemester } = useGetQuery<StatusSemester>({
         endpoint: `${endpoint}/sunting-krs/status-semester`,
         usePagination: false,
         params: {
            id_riwayat_pendidikan,
         },
      });

      const semesterFromList = daftarStatusSemester?.[0]?.id_semester;
      const activeSemester = id_semester ?? (semesterFromList ? String(semesterFromList) : "");

      const { results, isLoading } = useGetQuery<KelasKuliah>({
         endpoint: `${endpoint}/sunting-krs/init-config-sunting-krs`,
         usePagination: false,
         params:
            !isLoadingStatusSemester && activeSemester
               ? {
                    id_riwayat_pendidikan,
                    id_semester: activeSemester,
                 }
               : {},
         enabled: Boolean(!isLoadingStatusSemester && activeSemester),
      });

      useEffect(() => {
         if (isLoadingStatusSemester && !activeSemester) return;

         form.reset(
            {
               ...defaultValues,
               sunting_krs: {
                  id_riwayat_pendidikan,
                  id_semester: String(activeSemester),
                  kelas:
                     results?.map((item) => ({
                        ...mapKelasKuliahToFormValues(item),
                        id_kelas_kuliah: String(item.id),
                        matakuliah: mapMatakuliahToFormValues(item.matakuliah),
                        kelas_kuliah_jadwal:
                           item.kelas_kuliah_jadwal?.map((kkj) => ({
                              ...mapKelasKuliahJadwalToFormValues(kkj),
                              jam_mulai: mapSlotWaktuToFormValues(kkj.jam_mulai),
                              jam_selesai: mapSlotWaktuToFormValues(kkj.jam_selesai),
                           })) ?? [],
                        checked: false,
                     })) ?? [],
               },
            },
            { keepDefaultValues: true },
         );
      }, [activeSemester, form, id_riwayat_pendidikan, isLoadingStatusSemester, results]);

      const optionsStatusSemester = useSelectOptions(daftarStatusSemester, "id_semester", "periode.nama");

      return (
         <Skeleton className="mt-4" loading={isLoadingStatusSemester || isLoading} name="data_table">
            <FieldSet className="mt-4">
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField
                        name="sunting_krs.id_semester"
                        validators={{
                           onChange: ({ value }) => setId_semester(String(value)),
                        }}
                     >
                        {(field) => <field.Combobox col="2" label="Periode" options={optionsStatusSemester} error={getFieldError(field)} />}
                     </form.AppField>
                  </div>
                  <form.Field name="sunting_krs.kelas" mode="array">
                     {(field) => {
                        const values = field.state.value ?? [];

                        return (
                           <DataTable
                              usePagination={false}
                              total={values.length}
                              data={values}
                              columns={defineColumns<SuntingKRSKelasKuliah>()([
                                 {
                                    header: (
                                       <form.AppField name={`sunting_krs.kelas`}>
                                          {(field) => {
                                             const values = field.state?.value as SuntingKRSKelasKuliah[] | undefined;
                                             const allChecked = (values?.length ?? 0) > 0 && (values?.every((v) => v.checked) ?? false);

                                             const handleCheckAll = (checked: boolean) => {
                                                values?.forEach((_, index) => {
                                                   form.setFieldValue(`sunting_krs.kelas[${index}].checked`, checked);
                                                });
                                             };

                                             return (
                                                <div className="flex justify-center items-center gap-0 h-6">
                                                   <field.Checkbox checked={allChecked} onCheckedChange={handleCheckAll} />
                                                </div>
                                             );
                                          }}
                                       </form.AppField>
                                    ),
                                    cell: ({ row }) => {
                                       return (
                                          <form.AppField name={`sunting_krs.kelas[${row.index}].checked`}>
                                             {(subField) => (
                                                <div className="flex justify-center items-center gap-0 h-6">
                                                   <subField.Checkbox
                                                      checked={Boolean(subField.state.value)}
                                                      onCheckedChange={(checked: boolean) => subField.handleChange(checked)}
                                                   />
                                                </div>
                                             )}
                                          </form.AppField>
                                       );
                                    },
                                    meta: { className: "text-center" },
                                 },
                                 {
                                    header: "kelas",
                                    meta: { className: "text-center" },
                                    accessorKey: "nama",
                                 },
                                 {
                                    header: "mata kuliah",
                                    cell: ({ row }) => {
                                       const { original } = row;
                                       return joinNullable(original.matakuliah.kode, original.matakuliah.nama);
                                    },
                                 },
                                 {
                                    header: "sks",
                                    meta: { className: "text-center" },
                                    accessorKey: "matakuliah.sks",
                                 },
                                 {
                                    header: "jadwal mingguan",
                                    cell: ({ row }) => {
                                       const { original } = row;

                                       const { kelas_kuliah_jadwal } = original;

                                       if (kelas_kuliah_jadwal.length > 0) {
                                          const jadwal = kelas_kuliah_jadwal[0];

                                          return `${getNamaHari(jadwal.tanggal)} - ${jadwal.jam_mulai?.waktu} s.d ${jadwal.jam_selesai?.waktu}`;
                                       }
                                    },
                                 },
                              ])}
                           />
                        );
                     }}
                  </form.Field>
               </FieldGroup>
            </FieldSet>
         </Skeleton>
      );
   },
});
