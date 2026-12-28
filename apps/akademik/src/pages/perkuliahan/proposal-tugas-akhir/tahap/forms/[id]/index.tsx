import CardForms from "@/components/card-forms";
import { endpoint } from "../../utils";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { useCallback, useEffect } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { mapTahapProposalToFormValues, transformTahapProposal } from "@/lib/types/tahap_proposal";
import { composeValidators, required } from "@/hooks/validation-schema";
import { useParams } from "react-router-dom";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";

export default function Index() {
   const { id } = useParams();

   const form = useAppForm({
      defaultValues: {},
      onSubmit: ({ value }) => {
         onSubmit(transformTahapProposal(value));
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id,
      endpoint,
      form,
      refetchQuery: [[endpoint]],
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail({
      endpoint,
      id,
   });

   useEffect(() => {
      if (contentDetail && !isLoadingDetail) {
         form.reset(mapTahapProposalToFormValues(contentDetail), {
            keepDefaultValues: true,
         });
      }
      return () => {};
   }, [contentDetail, form, isLoadingDetail]);

   if (isLoadingDetail) {
      return <div>loading...</div>;
   }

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
