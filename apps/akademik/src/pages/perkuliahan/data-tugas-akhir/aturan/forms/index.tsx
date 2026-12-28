import CardForms from "@/components/card-forms";
import { FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { endpoint, type ContentOptionsForms } from "../utils";
import { aturanTugasAkhirFormDefaults, transformAturanTugasAkhir } from "@/lib/types/aturan_tugas_akhir";
import { lazy, useCallback } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useNavigate } from "react-router-dom";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

const DefaultForms = lazy(() =>
   import("../component/default-forms").then((module) => ({
      default: module.DefaultForms,
   })),
);

export default function Index() {
   const navigate = useNavigate();

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptionsForms>({
      endpoint,
      id: "options-forms",
   });

   const form = useAppForm({
      defaultValues: { ...aturanTugasAkhirFormDefaults, unit: "" },
      onSubmit: ({ value }) => {
         const payload = transformAturanTugasAkhir({ ...value });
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
            return navigate(`${endpoint}/detail/${data?.id_aturan}`);
         }
      },
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   return (
      <Skeleton loading={isLoadingOptions} name="perkuliahan_data_tugas_akhir_aturan_forms">
         <CardForms title="Aturan Tugas Akhir" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
            <FieldSet>
               <BoneSuspense name="perkuliahan_data_tugas_akhir_aturan_forms_default_forms">
                  <DefaultForms form={form} contentOptions={contentOptions} />
               </BoneSuspense>
            </FieldSet>
         </CardForms>
      </Skeleton>
   );
}
