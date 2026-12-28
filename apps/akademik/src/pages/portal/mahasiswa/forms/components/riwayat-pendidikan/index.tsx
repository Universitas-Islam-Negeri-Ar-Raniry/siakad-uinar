import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import { useMemo } from "react";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { appFormsValues, type ContentOptions } from "../../utils";

export const RiwayatPendidikanForms = withForm({
   defaultValues: appFormsValues,
   props: {
      contentOptions: {} as ContentOptions,
      disabled: false as boolean,
   },
   render: function Render({ form, contentOptions, disabled }) {
      const mappingJalurPendaftaran = useMemo(
         () =>
            contentOptions?.jalur_pendaftaran?.map((item) => ({
               value: String(item.id),
               label: joinNullable(item.nama, item.jalur_masuk.nama, item.jenis_pendaftaran.nama),
            })),
         [contentOptions.jalur_pendaftaran],
      );

      const mappingProgramStudi = useMemo(
         () =>
            contentOptions?.program_studi?.map((item) => ({
               value: String(item.id),
               label: joinNullable(item.tingkat_pend.jenjang, item.nama),
            })),
         [contentOptions.program_studi],
      );

      const optionsJalurPendaftaran = useSelectOptions(mappingJalurPendaftaran, "value", "label");
      const optionsPeriodeMasuk = useSelectOptions(contentOptions.periode, "id_periode", "nama");
      const optionsProgramStudi = useSelectOptions(mappingProgramStudi, "value", "label");
      const optionsPembiayaan = useSelectOptions(contentOptions.pembiayaan, "id", "nama");
      const optionsTahunKurikulum = useSelectOptions(contentOptions.tahun_kurikulum, "id", "tahun");
      const optionsSistemKuliah = useSelectOptions(contentOptions.sistem_kuliah, "id", "nama");

      return (
         <FieldSet>
            <FieldLegend>Riwayat Pendidikan</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="riwayat_pendidikan.nim"
                     validators={{
                        onChange: composeValidators(required),
                     }}
                  >
                     {(field) => <field.Input col="2" label="NIM" error={getFieldError(field)} disabled={disabled} />}
                  </form.AppField>
                  <form.AppField
                     name="riwayat_pendidikan.id_jalur_pendaftaran"
                     validators={{
                        onChange: composeValidators(required),
                     }}
                  >
                     {(field) => (
                        <field.Combobox col="6" label="Jalur Pendaftaran" error={getFieldError(field)} options={optionsJalurPendaftaran} />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="riwayat_pendidikan.id_periode_masuk"
                     validators={{
                        onChange: composeValidators(required, (val) => notInList(val, optionsPeriodeMasuk)),
                     }}
                  >
                     {(field) => (
                        <field.Combobox
                           col="2"
                           label="Periode Masuk"
                           error={getFieldError(field)}
                           options={optionsPeriodeMasuk}
                           disabled={disabled}
                        />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="riwayat_pendidikan.tanggal_daftar"
                     validators={{
                        onChange: composeValidators(required),
                     }}
                  >
                     {(field) => <field.DatePicker col="2" label="Tanggal Daftar" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="riwayat_pendidikan.id_prodi"
                     validators={{
                        onChange: composeValidators(required, (val) => notInList(val, optionsProgramStudi)),
                     }}
                  >
                     {(field) => (
                        <field.Combobox
                           col="3"
                           label="Program Studi"
                           error={getFieldError(field)}
                           options={optionsProgramStudi}
                           disabled={disabled}
                        />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="riwayat_pendidikan.id_pembiayaan"
                     validators={{
                        onChange: composeValidators(required, (val) => notInList(val, optionsPembiayaan)),
                     }}
                  >
                     {(field) => <field.Select col="2" label="Pembiayaan" error={getFieldError(field)} options={optionsPembiayaan} />}
                  </form.AppField>
                  <form.AppField
                     name="riwayat_pendidikan.biaya_masuk"
                     validators={{
                        onChange: composeValidators(required),
                     }}
                  >
                     {(field) => <field.Input col="2" label="Biaya Masuk" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="riwayat_pendidikan.id_tahun_kurikulum"
                     validators={{
                        onChange: composeValidators(required, (val) => notInList(val, optionsTahunKurikulum)),
                     }}
                  >
                     {(field) => (
                        <field.Combobox col="2" label="Tahun Kurikulum" error={getFieldError(field)} options={optionsTahunKurikulum} />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="riwayat_pendidikan.id_sistem_kuliah"
                     validators={{
                        onChange: composeValidators(required, (val) => notInList(val, optionsSistemKuliah)),
                     }}
                  >
                     {(field) => <field.Select col="2" label="Sistem Kuliah" error={getFieldError(field)} options={optionsSistemKuliah} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
