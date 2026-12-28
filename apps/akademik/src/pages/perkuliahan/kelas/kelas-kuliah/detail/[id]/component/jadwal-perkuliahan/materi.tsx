import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { detailDefaultValues, type DetailFormValues } from "../../../../utils";

export const MateriForms = withForm({
   defaultValues: detailDefaultValues("jadwal-perkuliahan") as DetailFormValues,
   render: function Render({ form }) {
      return (
         <FieldSet className="mt-4">
            <FieldLegend>Materi</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField name="rencana_materi">
                     {(field) => <field.TinymceEditor col="6" label="Rencana Materi" height={250} />}
                  </form.AppField>
                  <form.AppField name="realisasi_materi">
                     {(field) => <field.TinymceEditor col="6" label="Realisasi Materi" height={250} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
