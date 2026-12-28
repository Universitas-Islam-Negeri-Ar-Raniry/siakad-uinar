import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useCallback } from "react";
import { endpoint } from "../utils";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, required } from "@/hooks/validation-schema";
import { kategoriEdomFormDefaults, transformKategoriEdom } from "@/lib/types/kategori_edom";

export default function Index() {
   const form = useAppForm({
      defaultValues: kategoriEdomFormDefaults,
      onSubmit: ({ value }) => onSubmit(transformKategoriEdom({ ...value })),
   });

   const { onSubmit, isPending } = useSubmitData({
      form,
      endpoint,
      refetchQuery: [[endpoint]],
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   return (
      <CardForms title="Kategori EDOM" endpoint={endpoint} isPending={isPending} onSaveClick={handleSubmit}>
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="nama"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input label="Nama Kategori EDOM" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      </CardForms>
   );
}
