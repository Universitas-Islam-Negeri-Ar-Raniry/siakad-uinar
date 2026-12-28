import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { ID_LEMBAGA_AKREDITASI_BAN_PT } from "../utils";

export const AkreditasiForms = withForm({
   props: {
      optionsLembagaAkreditasi: [] as { value: string; label: string }[],
      optionsAkreditasi: [] as { value: string; label: string }[],
      optionsKelompokProdi: [] as { value: string; label: string }[],
      optionsKebutuhanLulusan: [] as { value: string; label: string }[],
   },
   render: function Render({ form, optionsLembagaAkreditasi, optionsAkreditasi, optionsKelompokProdi, optionsKebutuhanLulusan }) {
      return (
         <FieldSet className="mt-4">
            <FieldLegend>Akreditasi Program Studi</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="akreditasi_program_studi.id_lembaga_akreditasi"
                     validators={{
                        onChange: ({ value }) => composeValidators((val) => notInList(val, optionsLembagaAkreditasi))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select col="2" label="Lembaga Akreditasi" error={getFieldError(field)} options={optionsLembagaAkreditasi} />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="akreditasi_program_studi.id_akreditasi"
                     validators={{
                        onChange: ({ value }) => composeValidators((val) => notInList(val, optionsLembagaAkreditasi))(String(value)),
                     }}
                  >
                     {(field) => <field.Select col="2" label="Akreditasi" error={getFieldError(field)} options={optionsAkreditasi} />}
                  </form.AppField>
                  <form.AppField name="akreditasi_program_studi.nilai">
                     {(field) => <field.Input col="2" label="Nilai Akreditasi" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="akreditasi_program_studi.no_sk_akreditasi">
                     {(field) => <field.Input col="2" label="No. SK Akreditasi" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="akreditasi_program_studi.tanggal_sk_akreditasi">
                     {(field) => <field.DatePicker col="2" label="Tanggal SK Akreditasi" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="akreditasi_program_studi.tanggal_berlaku_akreditasi">
                     {(field) => <field.DatePicker col="2" label="Tanggal Berlaku Akreditasi" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="akreditasi_program_studi.tanggal_berakhir_akreditasi">
                     {(field) => (
                        <field.DatePicker col="2" label="Tanggal Berakhir Akreditasi" error={getFieldError(field)} futureYears={5} />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="akreditasi_program_studi.id_kelompok_prodi"
                     validators={{
                        onChangeListenTo: ["akreditasi_program_studi.id_lembaga_akreditasi"],
                        onChange: ({ value, fieldApi }) => {
                           const lembagaAkreditasi = fieldApi.form.getFieldValue("akreditasi_program_studi.id_lembaga_akreditasi");

                           if (lembagaAkreditasi === ID_LEMBAGA_AKREDITASI_BAN_PT) {
                              return composeValidators(required, (val) => notInList(val, optionsKelompokProdi))(String(value));
                           }
                        },
                     }}
                  >
                     {(field) => {
                        const lembagaAkreditasi = field.form.getFieldValue("akreditasi_program_studi.id_lembaga_akreditasi");

                        return (
                           <field.Select
                              col="2"
                              label="Kelompok Prodi"
                              error={getFieldError(field)}
                              options={optionsKelompokProdi}
                              disabled={lembagaAkreditasi !== ID_LEMBAGA_AKREDITASI_BAN_PT}
                           />
                        );
                     }}
                  </form.AppField>
                  <form.AppField
                     name="akreditasi_program_studi.id_kebutuhan_lulusan"
                     validators={{
                        onChangeListenTo: ["akreditasi_program_studi.id_lembaga_akreditasi"],
                        onChange: ({ value, fieldApi }) => {
                           const lembagaAkreditasi = fieldApi.form.getFieldValue("akreditasi_program_studi.id_lembaga_akreditasi");

                           if (lembagaAkreditasi === ID_LEMBAGA_AKREDITASI_BAN_PT) {
                              return composeValidators(required, (val) => notInList(val, optionsKebutuhanLulusan))(String(value));
                           }
                        },
                     }}
                  >
                     {(field) => {
                        const lembagaAkreditasi = field.form.getFieldValue("akreditasi_program_studi.id_lembaga_akreditasi");

                        return (
                           <field.Select
                              col="2"
                              label="Kebutuhan Lulusan"
                              error={getFieldError(field)}
                              options={optionsKebutuhanLulusan}
                              disabled={lembagaAkreditasi !== ID_LEMBAGA_AKREDITASI_BAN_PT}
                           />
                        );
                     }}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
