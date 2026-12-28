import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { defaultValues, endpoint, transformPayload } from "../utils";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useCallback } from "react";
import { getFieldError } from "@/hooks/get-field-error";

export default function Index() {
   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         const payload = transformPayload(value);
         onSubmit(payload);
      },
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
      <CardForms title="Jenis Dokumen Pendukung" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField name="nama">
                     {(field) => <field.Input label="Nama Jenis Dokumen Pendukung" error={getFieldError(field)} onFocus={true} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      </CardForms>
   );
}
