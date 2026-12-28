import { withForm } from "@/hooks/form";
import { appFormValues } from "../../utils";
import { getFieldError } from "@/hooks/get-field-error";
import { enumToLabel, useSelectOptions } from "@/lib/utils";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";

export const DefaultForms = withForm({
   defaultValues: appFormValues,
   render: function Render({ form }) {
      const optionsStatus = useSelectOptions(
         Object.keys(iya_tidak).map((key) => ({
            value: key,
            label: enumToLabel(key).toUpperCase(),
         })),
         "value",
         "label",
      );

      return (
         <>
            <div className="row">
               <form.AppField
                  name="nama"
                  validators={{
                     onChange: ({ value }) => composeValidators(required)(String(value)),
                  }}
               >
                  {(field) => <field.Input col="5" label="Nama Syarat Yudisium" autoFocus={true} error={getFieldError(field)} />}
               </form.AppField>
               <form.AppField name="keterangan">{(field) => <field.Input col="5" label="Keterangan" />}</form.AppField>
               <form.AppField
                  name="aktif"
                  validators={{
                     onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsStatus))(String(value)),
                  }}
               >
                  {(field) => <field.Select col="2" options={optionsStatus} label="Aktif" error={getFieldError(field)} />}
               </form.AppField>
            </div>
         </>
      );
   },
});
