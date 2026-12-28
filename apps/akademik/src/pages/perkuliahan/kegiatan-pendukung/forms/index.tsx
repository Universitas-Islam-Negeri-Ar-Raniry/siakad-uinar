import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { appFormValues, endpoint, type ContentOptionsForms } from "../utils";
import { lazy, useCallback } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

const DefaultForms = lazy(() =>
   import("./component/default").then((module) => ({
      default: module.DefaultForms,
   })),
);

export default function Index() {
   const form = useAppForm({
      defaultValues: appFormValues,
      onSubmit: ({ value }) => onSubmit({ ...value }),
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

   if (isLoadingOptions) {
      return <div>loading...</div>;
   }

   return (
      <Skeleton loading={isLoadingOptions} name="perkuliahan_kegiatan_pendukung_forms">
         <CardForms title="Kegiatan Pendukung" endpoint={endpoint} isPending={isPending} onSaveClick={handleSubmit}>
            <FieldSet>
               <FieldGroup className="gap-3">
                  <BoneSuspense name="perkuliahan_kegiatan_pendukung_forms_default_forms">
                     <DefaultForms form={form} contentOptions={contentOptions} selectedInstansi={[]} />
                  </BoneSuspense>
               </FieldGroup>
            </FieldSet>
         </CardForms>
      </Skeleton>
   );
}
