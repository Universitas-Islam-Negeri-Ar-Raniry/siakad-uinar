import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { defaultValues } from "../utils";

export const InformasiForms = withForm({
   defaultValues: defaultValues,
   render: function Render({ form }) {
      return (
         <FieldSet className="mt-4">
            <FieldLegend>Informasi Fakultas</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField name="visi">
                     {(field) => <field.TinymceEditor col="6" label="Visi Fakultas" />}
                  </form.AppField>
                  <form.AppField name="misi">
                     {(field) => <field.TinymceEditor col="6" label="Misi Fakultas" />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
