import CardForms from "@/components/card-forms";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { defaultValues, endpoint, transformPayload } from "../utils";
import { lazy, useCallback } from "react";
import { BoneSuspense } from "boneyard-js/react";
import { resetServerErrors } from "@/hooks/reset-server-errors";

const DefaultForms = lazy(() =>
   import("./default-forms").then((module) => ({
      default: module.DefaultForms,
   })),
);

const ModuleForms = lazy(() =>
   import("./module-forms").then((module) => ({
      default: module.ModuleForms,
   })),
);

const ProgramStudiForms = lazy(() =>
   import("./program-studi-forms").then((module) => ({
      default: module.ProgramStudiForms,
   })),
);

export default function Index() {
   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         onSubmit({ ...transformPayload(value) });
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
      <CardForms title="Pengguna" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
         <BoneSuspense name="pengguna_forms_default_forms">
            <DefaultForms form={form} disable_input={false} />
         </BoneSuspense>
         <BoneSuspense name="pengguna_forms__module_forms">
            <ModuleForms form={form} />
         </BoneSuspense>
         <BoneSuspense name="pengguna_forms_program_studi">
            <ProgramStudiForms form={form} />
         </BoneSuspense>
      </CardForms>
   );
}
