import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { defaultValues } from "../../../utils";
import { getFieldError } from "@/hooks/get-field-error";

export const Informasi = withForm({
   defaultValues,
   render: function Render({ form }) {
      return (
         <FieldSet className="mt-4">
            <FieldLegend>Informasi</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField name="visi">
                     {(field) => <field.TinymceEditor label="Visi" error={getFieldError(field)} height={300} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="misi">
                     {(field) => <field.TinymceEditor label="Misi" error={getFieldError(field)} height={300} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
