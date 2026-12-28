import CardForms from "@/components/card-forms";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { appFormValues, endpoint, transformPayload, type ContentOptions } from "../utils";
import { lazy, useCallback } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { TugasAkhir } from "@/lib/types/tugas_akhir";
import { useNavigate } from "react-router-dom";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

const DefaultForms = lazy(() =>
   import("./component/default").then((module) => ({
      default: module.DefaultForms,
   })),
);

export default function Index() {
   const navigate = useNavigate();

   const form = useAppForm({
      defaultValues: appFormValues,
      onSubmit: ({ value }) => {
         const payload = transformPayload(value);
         onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      form,
      endpoint,
      refetchQuery: [[endpoint]],
      redirect: false,
      onSuccessCallback: (res) => {
         const { success, data } = res;
         if (success) {
            return navigate(`${endpoint}/detail/${data?.id}`);
         }
      },
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "options-form",
   });

   return (
      <Skeleton loading={isLoadingOptions} name="perkuliahan_data_tugas_akhir_daftar_forms">
         <CardForms title="Daftar Tugas Akhir" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
            <BoneSuspense name="perkuliahan_data_tugas_akhir_daftar_forms_default_forms">
               <DefaultForms form={form} contentOptions={contentOptions} contentDetail={{} as TugasAkhir} />
            </BoneSuspense>
         </CardForms>
      </Skeleton>
   );
}
