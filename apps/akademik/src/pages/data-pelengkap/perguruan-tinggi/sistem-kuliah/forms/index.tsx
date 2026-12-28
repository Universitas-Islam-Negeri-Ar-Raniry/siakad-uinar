import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { useSubmitData } from "@/hooks/use-submit-data";
import { composeValidators, required } from "@/hooks/validation-schema";
import { sistemKuliahFormDefaults, transformSistemKuliah } from "@/lib/types/sistem_kuliah";

const endpoint = "/data-pelengkap/perguruan-tinggi/sistem-kuliah";

export default function Index() {
   const form = useAppForm({
      defaultValues: sistemKuliahFormDefaults,
      onSubmit: ({ value }) => {
         const payload = transformSistemKuliah({ ...value });

         onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      endpoint,
      refetchQuery: [[endpoint]],
      form,
   });

   return (
      <CardForms title="Sistem Kuliah" endpoint={endpoint} onSaveClick={form.handleSubmit} isPending={isPending}>
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="nama"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="6" label="Nama Sistem Kuliah" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      </CardForms>
   );
}
