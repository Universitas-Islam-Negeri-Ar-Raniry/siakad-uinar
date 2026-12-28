import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { defaultValues } from "../../../utils";
import { getFieldError } from "@/hooks/get-field-error";

export const Kontak = withForm({
   defaultValues,
   render: function Render({ form }) {
      return (
         <FieldSet className="mt-4">
            <FieldLegend>Kontak</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField name="alamat">
                     {(field) => <field.Input label="Alamat" col="6" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="telepon">
                     {(field) => <field.Input label="Telepon" col="2" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="email">
                     {(field) => <field.Input label="Email" col="2" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="alamat_website">
                     {(field) => <field.Input label="Alamat Website" col="2" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="fax">{(field) => <field.Input label="Fax" col="2" error={getFieldError(field)} />}</form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
