import { withForm } from "@/hooks/form";
import { defaultValues } from "../../../utils";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, required } from "@/hooks/validation-schema";

export const SettingsKKNI = withForm({
   defaultValues,
   render: function Render({ form }) {
      return (
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="skpi_kkni.pendahuluan"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.TinymceEditor label="Pendahuluan" error={getFieldError(field)} height={200} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="skpi_kkni.pendahuluan_en"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.TinymceEditor label="Pendahuluan (EN)" error={getFieldError(field)} height={200} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="skpi_kkni.info_kkni"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.TinymceEditor label="Info KKNI" error={getFieldError(field)} height={200} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="skpi_kkni.info_kkni_en"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.TinymceEditor label="Info KKNI (EN)" error={getFieldError(field)} height={200} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
