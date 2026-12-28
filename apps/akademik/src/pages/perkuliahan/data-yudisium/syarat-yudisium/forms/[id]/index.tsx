import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { appFormValues, endpoint } from "../../utils";
import { mapSyaratYudisiumToFormValues, transformSyaratYudisium, type SyaratYudisium } from "@/lib/types/syarat_yudisium";
import { lazy, useCallback, useEffect } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useParams } from "react-router-dom";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

const DefaultForms = lazy(() =>
   import("../component/default").then((module) => ({
      default: module.DefaultForms,
   })),
);

export default function Index() {
   const { id } = useParams();

   const form = useAppForm({
      defaultValues: appFormValues,
      onSubmit: ({ value }) => {
         const payload = transformSyaratYudisium({ ...value });
         onSubmit(payload);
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

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<SyaratYudisium>({
      endpoint,
      id,
   });

   useEffect(() => {
      if (isLoadingDetail || !contentDetail) return;
      form.reset(
         {
            ...appFormValues,
            ...mapSyaratYudisiumToFormValues(contentDetail),
         },
         { keepDefaultValues: true },
      );

      return () => {};
   }, [contentDetail, form, isLoadingDetail]);

   return (
      <Skeleton loading={isLoadingDetail} name="perkuliahan_data_yudisium_syarat_yudisium_forms">
         <CardForms title="Syarat Yudisium" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
            <FieldSet>
               <FieldGroup className="gap-3">
                  <BoneSuspense name="perkuliahan_data_yudisium_syarat_yudisium_forms_default_forms">
                     <DefaultForms form={form} />
                  </BoneSuspense>
               </FieldGroup>
            </FieldSet>
         </CardForms>
      </Skeleton>
   );
}
