import { withForm } from "@/hooks/form";
import { defaultValues } from "../../utils";
import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, required } from "@/hooks/validation-schema";

export const FormDetailAturan = withForm({
   defaultValues,
   render: function Render({ form }) {
      return (
         <FieldSet className="mt-4">
            <FieldLegend>Detail Aturan</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="tanggal_awal_penawaran"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.DatePicker col="2" label="Tanggal Awal Penawaran" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="tanggal_akhir_penawaran"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.DatePicker col="2" label="Tanggal Akhir Penawaran" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="periode.tanggal_awal_kuliah"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.DatePicker col="2" label="Tanggal Awal Kuliah" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="periode.tanggal_akhir_kuliah"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.DatePicker col="2" label="Tanggal Akhir Kuliah" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="minimal_jumlah_pendaftar"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input type="number" col="2" label="Minimal Jumlah Pendaftar" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
