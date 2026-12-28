import { FieldDescription, FieldGroup, FieldLegend, FieldSeparator, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { useStore } from "@tanstack/react-form";
import {
   requiredText,
   validateJamSelesai,
   validateTanggalSelesai,
} from "../../periode-pendaftaran/detail/[id]/component/use-jadwal-seleksi-form";
import { defaultValues, type OptionItem } from "../utils";

type PeriodeOptions = { seleksi: OptionItem[]; jenisProgram: OptionItem[] };

export const DefaultForms = withForm({
   defaultValues,
   props: {
      isLoadingOptions: false as boolean,
      optionsPeriodePendaftaran: [] as OptionItem[],
      optionsByPeriode: new Map() as Map<string, PeriodeOptions>,
   },
   render: function Render({ form, isLoadingOptions, optionsPeriodePendaftaran, optionsByPeriode }) {
      const idPeriode = useStore(form.store, (state) => state.values.id_periode_pendaftaran);

      const optionsPeriode = optionsByPeriode.get(idPeriode);

      return (
         <>
            <FieldSet>
               <div className="space-y-1">
                  <FieldLegend>Tahapan Seleksi</FieldLegend>
                  <FieldDescription>
                     Pilih periode pendaftaran terlebih dahulu; tahapan seleksi dan jenis program mengikuti periode tersebut. Kolom bertanda
                     * wajib diisi.
                  </FieldDescription>
               </div>
               <FieldGroup className="gap-3">
                  <div className="row gap-y-3">
                     <form.AppField
                        name="id_periode_pendaftaran"
                        listeners={{
                           // Tahapan dan jenis program milik periode lama tidak berlaku lagi.
                           onChange: () => {
                              form.setFieldValue("id_seleksi_pendaftaran", "");
                              form.setFieldValue("id_jenis_program_periode_pendaftaran", "");
                           },
                        }}
                        validators={{ onChange: ({ value }) => requiredText(value) }}
                     >
                        {(field) => (
                           <field.Combobox
                              label="Periode Pendaftaran"
                              col="12"
                              required
                              placeholder="Pilih periode pendaftaran"
                              options={optionsPeriodePendaftaran}
                              isLoading={isLoadingOptions}
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                     <form.AppField name="id_seleksi_pendaftaran" validators={{ onChange: ({ value }) => requiredText(value) }}>
                        {(field) => (
                           <field.Combobox
                              label="Tahapan Seleksi"
                              col="6"
                              required
                              disabled={!idPeriode}
                              placeholder={idPeriode ? "Pilih tahapan seleksi" : "Pilih periode dulu"}
                              options={optionsPeriode?.seleksi ?? []}
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="id_jenis_program_periode_pendaftaran"
                        validators={{ onChange: ({ value }) => requiredText(value) }}
                     >
                        {(field) => (
                           <field.Combobox
                              label="Jenis Program"
                              col="6"
                              required
                              disabled={!idPeriode}
                              placeholder={idPeriode ? "Pilih jenis program" : "Pilih periode dulu"}
                              options={optionsPeriode?.jenisProgram ?? []}
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>

            <FieldSeparator className="my-6" />

            <FieldSet>
               <div className="space-y-1">
                  <FieldLegend>Waktu Pelaksanaan</FieldLegend>
                  <FieldDescription>Bila mulai dan selesai di hari yang sama, jam selesai harus setelah jam mulai.</FieldDescription>
               </div>
               <FieldGroup className="gap-3">
                  <div className="row gap-y-3">
                     <form.AppField name="tanggal_mulai" validators={{ onChange: ({ value }) => requiredText(value) }}>
                        {(field) => <field.DatePicker label="Tanggal Mulai" col="3" required error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField
                        name="tanggal_selesai"
                        validators={{
                           onChangeListenTo: ["tanggal_mulai"],
                           onChange: ({ value, fieldApi }) => validateTanggalSelesai(value, fieldApi.form.getFieldValue("tanggal_mulai")),
                        }}
                     >
                        {(field) => <field.DatePicker label="Tanggal Selesai" col="3" required error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField name="jam_mulai" validators={{ onChange: ({ value }) => requiredText(value) }}>
                        {(field) => <field.Input label="Jam Mulai" col="3" type="time" required error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField
                        name="jam_selesai"
                        validators={{
                           onChangeListenTo: ["jam_mulai", "tanggal_mulai", "tanggal_selesai"],
                           onChange: ({ value, fieldApi }) => {
                              const { getFieldValue } = fieldApi.form;
                              return validateJamSelesai(
                                 value,
                                 getFieldValue("jam_mulai"),
                                 getFieldValue("tanggal_mulai") === getFieldValue("tanggal_selesai"),
                              );
                           },
                        }}
                     >
                        {(field) => <field.Input label="Jam Selesai" col="3" type="time" required error={getFieldError(field)} />}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>

         </>
      );
   },
});
