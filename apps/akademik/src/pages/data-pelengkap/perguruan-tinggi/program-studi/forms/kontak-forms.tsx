import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, validEmail } from "@/hooks/validation-schema";

export const KontakForms = withForm({
   render: function Render({ form }) {
      return (
         <FieldSet className="mt-4">
            <FieldLegend>Kontak Program Studi</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField name="kontak_program_studi.alamat">
                     {(field) => <field.Input col="9" label="Alamat Lengkap" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="kontak_program_studi.email"
                     validators={{
                        onChange: ({ value }) => composeValidators(validEmail)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="3" label="Email" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="kontak_program_studi.telepon">
                     {(field) => <field.Input col="3" label="Nomor Telepon" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="kontak_program_studi.website">
                     {(field) => <field.Input col="3" label="Alamat Website" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
