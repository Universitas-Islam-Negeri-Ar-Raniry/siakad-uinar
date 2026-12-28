import { FieldGroup, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { defaultValues } from "../../../utils";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, required } from "@/hooks/validation-schema";

export const SikapKhusus = withForm({
   defaultValues,
   render: function Render({ form }) {
      return (
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="skpi_sikap.sikap"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.TinymceEditor label="Sikap Khusus" error={getFieldError(field)} height={200} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="skpi_sikap.sikap_en">
                     {(field) => <field.TinymceEditor label="Sikap Khusus (EN)" error={getFieldError(field)} height={200} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
