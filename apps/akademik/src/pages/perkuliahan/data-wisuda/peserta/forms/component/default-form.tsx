import { withForm } from "@/hooks/form";
import { defaultValues, endpoint, type ContentOptions, type SelectedMahasiswaOptions } from "../../utils";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { enumToLabel, joinNullable, useSelectOptions } from "@/lib/utils";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { useState } from "react";
import { useDeferredQuery } from "@/hooks/use-deferred-query";
import { getFieldError } from "@/hooks/get-field-error";
import { useGetQuery } from "@/hooks/use-get-query";
import type { PesertaYudisium } from "@/lib/types/peserta_yudisium";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { useParams } from "react-router-dom";

export const DefaultForm = withForm({
   defaultValues,
   props: {
      contentOptions: {} as ContentOptions,
      selectedMahasiswa: [] as SelectedMahasiswaOptions[],
   },
   render: function Render({ form, contentOptions, selectedMahasiswa }) {
      const { id } = useParams();

      const [cariMahasiswa, setCariMahasiswa] = useState<string>("");

      const keywordMahasiswa = useDeferredQuery(cariMahasiswa);

      const { results: daftarMahasiswa } = useGetQuery<PesertaYudisium>({
         endpoint: `${endpoint}/cari-mahasiswa`,
         params: keywordMahasiswa ? { keyword: keywordMahasiswa } : {},
         enabled: Boolean(keywordMahasiswa),
         usePagination: false,
      });

      const optionsMahasiswa = useSelectOptions(
         daftarMahasiswa?.map((item) => ({
            ...item,
            label: joinNullable(item?.riwayat_pendidikan?.nim, item?.riwayat_pendidikan?.mahasiswa?.nama_mahasiswa),
         })) ?? [],
         "id_riwayat_pendidikan",
         "label",
      );

      const optionsIyaTidak = useSelectOptions(
         Object.keys(iya_tidak).map((item) => ({
            value: item,
            label: enumToLabel(item).toUpperCase(),
         })),
         "value",
         "label",
      );

      const optionsPeriodeWisuda = useSelectOptions(
         contentOptions?.periode_wisuda?.map((item) => ({
            ...item,
            label: joinNullable(item.nama, item.periode?.nama),
         })) ?? [],
         "id",
         "label",
      );

      return (
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="id_riwayat_pendidikan"
                     validators={{
                        onChange: ({ value }) => {
                           if (value) {
                              const rowOptions = [...optionsMahasiswa, ...selectedMahasiswa]?.find((e) => e.value === value);

                              form.setFieldValue("angkatan", String(rowOptions?.riwayat_pendidikan?.angkatan));
                              form.setFieldValue(
                                 "program_studi",
                                 joinNullable(
                                    rowOptions?.riwayat_pendidikan?.program_studi?.tingkat_pend?.jenjang,
                                    rowOptions?.riwayat_pendidikan?.program_studi?.nama,
                                 ),
                              );
                              form.setFieldValue(
                                 "periode_yudisium",
                                 joinNullable(rowOptions?.periode_yudisium?.nama, rowOptions?.periode_yudisium?.periode?.nama),
                              );
                              form.setFieldValue("ipk", String(rowOptions?.ipk));
                              form.setFieldValue("id_peserta_yudisium", String(rowOptions?.id));
                           }

                           return composeValidators(required, (val) => notInList(val, [...optionsMahasiswa, ...selectedMahasiswa]))(
                              String(value),
                           );
                        },
                     }}
                  >
                     {(field) => (
                        <field.Combobox
                           col="4"
                           label="Mahasiswa Yudisium"
                           error={getFieldError(field)}
                           onSearch={setCariMahasiswa}
                           options={[...optionsMahasiswa, ...selectedMahasiswa]}
                           disabled={Boolean(id)}
                        />
                     )}
                  </form.AppField>
                  <form.AppField name="angkatan">{(field) => <field.Input col="2" label="Angkatan" disabled={true} />}</form.AppField>
                  <form.AppField name="program_studi">
                     {(field) => <field.Input col="3" label="Program Studi" disabled={true} />}
                  </form.AppField>
                  <form.AppField
                     name="id_periode_wisuda"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Combobox col="3" label="Periode Wisuda" options={optionsPeriodeWisuda} error={getFieldError(field)} />
                     )}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="periode_yudisium">
                     {(field) => <field.Input col="3" label="Periode Yudisium" disabled={true} />}
                  </form.AppField>
                  <form.AppField
                     name="ipk"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="1" label="IPK" disabled={true} error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="setuju_ikut_wisuda"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsIyaTidak))(String(value)),
                     }}
                  >
                     {(field) => <field.Select col="2" label="Setuju Ikut Wisuda" options={optionsIyaTidak} error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="validasi_mengikuti_wisuda"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsIyaTidak))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select col="2" label="Validasi Mengikuti Wisuda" options={optionsIyaTidak} error={getFieldError(field)} />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="hadir_dalam_wisuda"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsIyaTidak))(String(value)),
                     }}
                  >
                     {(field) => <field.Select col="2" label="Hadir Dalam Wisuda" options={optionsIyaTidak} error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="jumlah_undangan">
                     {(field) => <field.Input type="number" col="2" label="Jumlah Undangan" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
