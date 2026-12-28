import CardForms from "@/components/card-forms";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { BoneSuspense } from "boneyard-js/react";
import { lazy, useCallback } from "react";
import { defaultValues, endpoint } from "../utils";

const DefaultForms = lazy(() => import("./default-forms").then((module) => ({ default: module.DefaultForms })));

export default function Index() {
   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         onSubmit(value);
      },
   });

   const { onSubmit, isPending } = useSubmitData({ form, endpoint, refetchQuery: [[endpoint]] });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   return (
      <CardForms title="Aplikasi Internal" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
         <BoneSuspense name="aplikasi_internal_forms_default_forms">
            <DefaultForms form={form} />
         </BoneSuspense>
      </CardForms>
   );
}
