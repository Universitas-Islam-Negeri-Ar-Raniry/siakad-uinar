import { FieldGroup, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { defaultValues } from "../../../utils";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, required } from "@/hooks/validation-schema";

export const PenguasaanPengetahuan = withForm({
   defaultValues,
   render: function ({ form }) {
      return (
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="skpi_penguasaan.penguasaan"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.TinymceEditor label="Penguasaan Pengetahuan" error={getFieldError(field)} height={200} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="skpi_penguasaan.penguasaan_en">
                     {(field) => <field.TinymceEditor label="Penguasaan Pengetahuan (EN)" error={getFieldError(field)} height={200} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
