import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { useSubmitData } from "@/hooks/use-submit-data";
import { composeValidators, required } from "@/hooks/validation-schema";
import { kelompokPerkuliahanFormDefaults, transformKelompokPerkuliahan } from "@/lib/types/kelompok_perkuliahan";

const endpoint = "/data-pelengkap/perkuliahan/kelompok-perkuliahan";

export default function Index() {
   const form = useAppForm({
      defaultValues: kelompokPerkuliahanFormDefaults,
      onSubmit: ({ value }) => {
         const payload = transformKelompokPerkuliahan({ ...value });
         onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      form,
      endpoint,
      refetchQuery: [[endpoint]],
   });

   return (
      <CardForms title="Kelompok Perkuliahan" endpoint={endpoint} onSaveClick={form.handleSubmit} isPending={isPending}>
         <FieldSet>
            <FieldGroup className="gap-3">
                <div className="row">
                  <form.AppField
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                     name="urutan"
                  >
                     {(field) => <field.Input col="2" label="Urutan" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="nama"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="10" label="Nama Kelompok Perkuliahan" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      </CardForms>
   );
}
