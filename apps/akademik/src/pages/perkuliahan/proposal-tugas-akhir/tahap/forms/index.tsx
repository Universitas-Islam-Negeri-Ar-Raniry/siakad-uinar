import CardForms from "@/components/card-forms";
import { endpoint } from "../utils";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { useCallback } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { transformTahapProposal } from "@/lib/types/tahap_proposal";
import { composeValidators, required } from "@/hooks/validation-schema";

export default function Index() {
   const form = useAppForm({
      defaultValues: {},
      onSubmit: ({ value }) => {
         onSubmit(transformTahapProposal(value));
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      endpoint,
      form,
      refetchQuery: [[endpoint]],
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   return (
      <CardForms title="Tahap Proposal" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
         <FieldSet>
            <FieldGroup className="gap-3">
               <form.AppField
                  name="nama"
                  validators={{
                     onChange: ({ value }) => composeValidators(required)(String(value)),
                  }}
               >
                  {(field) => <field.Input label="Nama Tahapan" error={getFieldError(field)} />}
               </form.AppField>
            </FieldGroup>
         </FieldSet>
      </CardForms>
   );
}
