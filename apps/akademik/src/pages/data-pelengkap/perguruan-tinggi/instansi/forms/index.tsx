import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { useSubmitData } from "@/hooks/use-submit-data";
import { composeValidators, required } from "@/hooks/validation-schema";
import { instansiFormDefaults, transformInstansi } from "@/lib/types/instansi";

const endpoint = "/data-pelengkap/perguruan-tinggi/instansi";

export default function Index() {
   const form = useAppForm({
      defaultValues: instansiFormDefaults,
      onSubmit: ({ value }) => {
         const payload = transformInstansi({ ...value });
         onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      form,
      endpoint,
      refetchQuery: [[endpoint]],
   });

   return (
      <CardForms title="Instansi" endpoint={endpoint} onSaveClick={form.handleSubmit} isPending={isPending}>
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="nama"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="4" label="Nama Instansi" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="telepon">
                     {(field) => <field.Input col="2" label="Nomor Telepon" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="alamat">
                     {(field) => <field.Input col="6" label="Alamat Instansi" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      </CardForms>
   );
}
