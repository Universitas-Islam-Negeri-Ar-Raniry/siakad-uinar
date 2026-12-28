import CardForms from "@/components/card-forms";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { defaultValues, endpoint, transformPayload, type ContentOptions } from "../utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { lazy, useCallback } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

const FormDetailPeriode = lazy(() =>
   import("./component/detail-periode").then((module) => ({
      default: module.FormDetailPeriode,
   })),
);
const FormDetailAturan = lazy(() =>
   import("./component/detail-aturan").then((module) => ({
      default: module.FormDetailAturan,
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
      <Skeleton loading={isLoadingOptions} name="perkuliahan_semester_pendek_periode_forms">
         <CardForms title="Periode Semester Pendek" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
            <BoneSuspense name="perkuliahan_semester_pendek_periode_forms_form_detail_periode">
               <FormDetailPeriode form={form} contentOptions={contentOptions} />
            </BoneSuspense>
            <BoneSuspense className="mt-4" name="perkuliahan_semester_pendek_periode_forms_form_detail_aturan">
               <FormDetailAturan form={form} />
            </BoneSuspense>
         </CardForms>
      </Skeleton>
   );
}
