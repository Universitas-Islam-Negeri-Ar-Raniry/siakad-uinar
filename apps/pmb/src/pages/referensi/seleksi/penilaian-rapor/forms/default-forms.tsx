import { FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { defaultValues } from "../utils";

type SelectOption = { value: string; label: string };

export const DefaultForms = withForm({
   defaultValues,
   props: {
      autoFocus: false as boolean,
      optionsJenisPenilaianRapor: [] as SelectOption[],
      optionsMataPelajaran: [] as SelectOption[],
   },
   render: function Render({ form, autoFocus, optionsJenisPenilaianRapor, optionsMataPelajaran }) {
      return (
         <FieldSet>
            <div className="space-y-1">
               <FieldLegend>Informasi Penilaian Rapor</FieldLegend>
               <FieldDescription>Kolom bertanda * wajib diisi.</FieldDescription>
            </div>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="kode"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input label="Kode" col="3" required autoFocus={autoFocus} error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="nama"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input label="Nama Penilaian Rapor" col="9" required error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="id_jenis_penilaian_rapor"
                     validators={{
                        onChange: ({ value }) =>
                           composeValidators(required, (val) => notInList(val, optionsJenisPenilaianRapor))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Combobox
                           label="Jenis Penilaian Rapor"
                           col="6"
                           required
                           options={optionsJenisPenilaianRapor}
                           error={getFieldError(field)}
                        />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="id_mata_pelajaran_seleksi"
                     validators={{
                        onChange: ({ value }) => (value ? notInList(String(value), optionsMataPelajaran) : undefined),
                     }}
                  >
                     {(field) => (
                        <field.Combobox label="Mata Pelajaran" col="6" options={optionsMataPelajaran} error={getFieldError(field)} />
                     )}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="keterangan">
                     {(field) => <field.TextArea label="Keterangan" col="12" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
