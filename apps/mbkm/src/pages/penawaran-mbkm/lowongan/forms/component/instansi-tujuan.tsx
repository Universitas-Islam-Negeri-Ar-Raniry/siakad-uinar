import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { useSelectOptions } from "@/lib/utils";
import { defaultValues, type ContentOptions } from "../../utils";

const InstansiTujuan = withForm({
   defaultValues,
   props: {
      contentOptions: {} as ContentOptions | undefined,
   },
   render: function Render({ form, contentOptions }) {
      const optionsInstansi = useSelectOptions(contentOptions?.instansi ?? [], "id", "nama");

      return (
         <FieldSet className="mt-4">
            <FieldLegend>Instansi Tujuan</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="id_instansi_tujuan"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsInstansi))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Combobox label="Instansi Tujuan" col="12" error={getFieldError(field)} options={optionsInstansi} required />
                     )}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});

export default InstansiTujuan;
