import { FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, required } from "@/hooks/validation-schema";
import { defaultValues, validateMinLulus } from "../utils";

export const DefaultForms = withForm({
   defaultValues,
   props: {
      autoFocus: false as boolean,
   },
   render: function Render({ form, autoFocus }) {
      return (
         <FieldSet>
            <div className="space-y-1">
               <FieldLegend>Informasi Mata Pelajaran</FieldLegend>
               <FieldDescription>Kolom bertanda * wajib diisi. Kosongkan nilai minimal lulus jika tidak ada batas.</FieldDescription>
            </div>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="nama"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Input label="Nama Mata Pelajaran" col="9" required autoFocus={autoFocus} error={getFieldError(field)} />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="min_lulus"
                     validators={{
                        onChange: ({ value }) => validateMinLulus(String(value)),
                     }}
                  >
                     {(field) => <field.Input type="number" label="Nilai Minimal Lulus" col="3" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
