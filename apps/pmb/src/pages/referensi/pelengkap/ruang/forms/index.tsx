import CardForms from "@/components/card-forms";
import { PageTransition } from "@/components/page-transition";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { Skeleton } from "boneyard-js/react";
import { useCallback } from "react";
import { defaultValues, endpoint, transformPayload, useRuangOptions, type ContentOptions } from "../utils";
import { DefaultForms } from "./default-forms";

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

   const { optionsFakultas, optionsProgramStudi } = useRuangOptions(contentOptions);

   return (
      <PageTransition>
         <Skeleton loading={isLoadingOptions} name="referensi_pelengkap_ruang_forms">
            <CardForms title="Ruang Kuliah" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
               <DefaultForms form={form} autoFocus optionsFakultas={optionsFakultas} optionsProgramStudi={optionsProgramStudi} />
            </CardForms>
         </Skeleton>
      </PageTransition>
   );
}
