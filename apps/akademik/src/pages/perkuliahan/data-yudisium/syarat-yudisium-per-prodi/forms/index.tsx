import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { appFormsValues, endpoint, type ContentOptionsForms } from "../utils";
import { lazy, useCallback } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { transformSyaratYudisium } from "@/lib/types/syarat_yudisium";
import { transformSyaratYudisiumMaster } from "@/lib/types/syarat_yudisium_master";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

const DefaultForms = lazy(() =>
   import("./component/default").then((module) => ({
      default: module.DefaultForms,
   })),
);
const SyaratYudisium = lazy(() =>
   import("./component/syarat-yudisium").then((module) => ({
      default: module.SyaratYudisium,
   })),
);

export default function Index() {
   const form = useAppForm({
      defaultValues: appFormsValues,
      onSubmit: ({ value }) => {
         const payload = {
            ...transformSyaratYudisiumMaster({ ...value }),
            syarat: value.syarat.map((item) => transformSyaratYudisium({ ...item })) ?? [],
         };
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

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptionsForms>({
      endpoint,
      id: "options-forms",
   });

   return (
      <Skeleton loading={isLoadingOptions} name="perkuliahan_data_yudisium_syarat_yudisium_per_prodi_forms">
         <CardForms title="Syarat Yudisium Per Program Studi" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
            <FieldSet>
               <FieldGroup className="gap-3">
                  <BoneSuspense name="perkuliahan_data_yudisium_syarat_yudisium_per_prodi_forms_default_forms">
                     <DefaultForms form={form} contentOptions={contentOptions} />
                  </BoneSuspense>
                  <BoneSuspense name="perkuliahan_data_yudisium_syarat_yudisium_per_prodi_forms_syarat_yudisium">
                     <SyaratYudisium form={form} contentOptions={contentOptions} />
                  </BoneSuspense>
               </FieldGroup>
            </FieldSet>
         </CardForms>
      </Skeleton>
   );
}
