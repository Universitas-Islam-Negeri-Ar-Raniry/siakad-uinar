import CardForms from "@/components/card-forms";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { defaultValues, endpoint, transformPayload, type ContentOptions } from "../utils";
import { lazy, useCallback } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";

const DefaultForm = lazy(() =>
   import("./component/default-form").then((module) => ({
      default: module.DefaultForm,
   })),
);

export default function Index() {
   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "form-options",
   });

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
      <Skeleton loading={isLoadingOptions} name="perkuliahan_data_wisuda_peserta_forms">
         <CardForms title="Peserta Wisuda" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
            <BoneSuspense name="perkuliahan_data_wisuda_peserta_forms_default_form">
               <DefaultForm form={form} contentOptions={contentOptions} selectedMahasiswa={[]} />
            </BoneSuspense>
         </CardForms>
      </Skeleton>
   );
}
