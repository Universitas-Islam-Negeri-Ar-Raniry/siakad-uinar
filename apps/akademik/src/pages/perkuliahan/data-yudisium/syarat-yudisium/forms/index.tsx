import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { appFormValues, endpoint } from "../utils";
import { transformSyaratYudisium } from "@/lib/types/syarat_yudisium";
import { lazy, useCallback } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { BoneSuspense } from "boneyard-js/react";

const DefaultForms = lazy(() =>
   import("./component/default").then((module) => ({
      default: module.DefaultForms,
   })),
);

export default function Index() {
   const form = useAppForm({
      defaultValues: appFormValues,
      onSubmit: ({ value }) => {
         const payload = transformSyaratYudisium({ ...value });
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
      <CardForms title="Syarat Yudisium" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
         <FieldSet>
            <FieldGroup className="gap-3">
               <BoneSuspense name="perkuliahan_data_yudisium_syarat_yudisium_forms_default_forms">
                  <DefaultForms form={form} />
               </BoneSuspense>
            </FieldGroup>
         </FieldSet>
      </CardForms>
   );
}
