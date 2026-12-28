import CardForms from "@/components/card-forms";
import { endpoint } from "../../utils";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { useCallback, useEffect } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import {
   mapUnsurNilaiProposalToFormValues,
   transformUnsurNilaiProposal,
   unsurNilaiProposalFormDefaults,
   type UnsurNilaiProposal,
} from "@/lib/types/unsur_nilai_proposal";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, required } from "@/hooks/validation-schema";
import { useParams } from "react-router-dom";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";

export default function Index() {
   const { id } = useParams();

   const form = useAppForm({
      defaultValues: unsurNilaiProposalFormDefaults,
      onSubmit: ({ value }) => {
         onSubmit(transformUnsurNilaiProposal({ ...value }));
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id,
      form,
      endpoint,
      refetchQuery: [[endpoint]],
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<UnsurNilaiProposal>({
      endpoint,
      id,
   });

   useEffect(() => {
      if (!isLoadingDetail && contentDetail) {
         form.reset(mapUnsurNilaiProposalToFormValues(contentDetail), { keepDefaultValues: true });
      }
      return () => {};
   }, [contentDetail, form, isLoadingDetail]);

   if (isLoadingDetail) {
      return <div>loading...</div>;
   }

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
