import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { defaultValues } from "../../utils";

export const DokumenMou = withForm({
   defaultValues,
   props: {
      linkFileMou: "" as string | undefined,
   },
   render: function Render({ form, linkFileMou }) {
      return (
         <FieldSet className="mt-4">
            <FieldLegend>Dokumen MoU</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField name="file_mou">
                     {(field) => <field.Input type="file" label="File MoU" col="4" error={getFieldError(field)} />}
                  </form.AppField>
                  {linkFileMou && (
                     <div className="col-12 col-md-8 flex items-end">
                        <a href={linkFileMou} target="_blank" rel="noopener noreferrer" className="text-sm text-primary underline">
                           Lihat file MoU saat ini
                        </a>
                     </div>
                  )}
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
