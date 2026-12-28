import CardForms from "@/components/card-forms";
import { endpoint } from "../utils";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { useCallback } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { transformUnsurNilaiProposal, unsurNilaiProposalFormDefaults } from "@/lib/types/unsur_nilai_proposal";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, required } from "@/hooks/validation-schema";

export default function Index() {
   const form = useAppForm({
      defaultValues: unsurNilaiProposalFormDefaults,
      onSubmit: ({ value }) => {
         onSubmit(transformUnsurNilaiProposal({ ...value }));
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
      <CardForms title="Unsur Nilai Proposal" endpoint={endpoint} isPending={isPending} onSaveClick={handleSubmit}>
         <div className="row">
            <form.AppField
               name="kode"
               validators={{
                  onChange: ({ value }) => composeValidators(required)(String(value)),
               }}
            >
               {(field) => <field.Input label="Kode" col="2" error={getFieldError(field)} />}
            </form.AppField>
            <form.AppField
               name="nama"
               validators={{
                  onChange: ({ value }) => composeValidators(required)(String(value)),
               }}
            >
               {(field) => <field.Input label="Nama Unsur" col="10" error={getFieldError(field)} />}
            </form.AppField>
         </div>
      </CardForms>
   );
}
