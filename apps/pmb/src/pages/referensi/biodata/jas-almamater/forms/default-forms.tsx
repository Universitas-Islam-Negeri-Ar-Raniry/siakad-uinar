import { FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, required } from "@/hooks/validation-schema";
import { defaultValues } from "../utils";

export const DefaultForms = withForm({
   defaultValues,
   props: {
      autoFocus: false as boolean,
   },
   render: function Render({ form, autoFocus }) {
      return (
         <FieldSet>
            <div className="space-y-1">
               <FieldLegend>Informasi Jas Almamater</FieldLegend>
               <FieldDescription>Kolom bertanda * wajib diisi. Kode tidak boleh sama dengan data lain.</FieldDescription>
            </div>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="kode"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Input
                           label="Kode"
                           col="3"
                           required
                           autoFocus={autoFocus}
                           placeholder="Contoh: XL"
                           error={getFieldError(field)}
                        />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="nama"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Input label="Nama" col="9" required placeholder="Contoh: Extra Large" error={getFieldError(field)} />
                     )}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
