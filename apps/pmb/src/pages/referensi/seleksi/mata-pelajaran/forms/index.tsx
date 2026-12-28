import CardForms from "@/components/card-forms";
import { PageTransition } from "@/components/page-transition";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { Skeleton } from "boneyard-js/react";
import { useCallback } from "react";
import { defaultValues, endpoint, transformPayload } from "../utils";
import { DefaultForms } from "./default-forms";

export default function Index() {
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
      <PageTransition>
         <Skeleton loading={false} name="referensi_seleksi_mata_pelajaran_forms">
            <CardForms title="Mata Pelajaran" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
               <DefaultForms form={form} autoFocus />
            </CardForms>
         </Skeleton>
      </PageTransition>
   );
}
