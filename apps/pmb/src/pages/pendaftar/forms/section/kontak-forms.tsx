import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, maxLength, required, validEmail } from "@/hooks/validation-schema";
import { defaultValues } from "../../utils";

export const KontakForms = withForm({
   defaultValues,
   props: {},
   render: function Render({ form }) {
      return (
         <FieldSet>
            <FieldLegend>Kontak</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="email"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, validEmail, (val) => maxLength(val, 60))(String(value).trim()),
                     }}
                  >
                     {(field) => (
                        <field.Input
                           label="Email"
                           type="email"
                           col="4"
                           required
                           placeholder="nama@contoh.com"
                           error={getFieldError(field)}
                        />
                     )}
                  </form.AppField>
                  <form.AppField name="handphone" validators={{ onChange: ({ value }) => maxLength(String(value), 20) }}>
                     {(field) => (
                        <field.Input label="Nomor HP" type="tel" col="3" placeholder="08xxxxxxxxxx" error={getFieldError(field)} />
                     )}
                  </form.AppField>
                  <form.AppField name="telepon" validators={{ onChange: ({ value }) => maxLength(String(value), 20) }}>
                     {(field) => <field.Input label="Telepon Rumah" type="tel" col="3" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
