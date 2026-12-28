import CardForms from "@/components/card-forms";
import { GagalMemuat } from "@/components/gagal-memuat";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { lazy, useCallback, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import { defaultValues, endpoint, keFormValues, type Aplikasi } from "../../utils";

const DefaultForms = lazy(() => import("../default-forms").then((module) => ({ default: module.DefaultForms })));

export default function Index() {
   const { id } = useParams();
   const idTermuat = useRef<string | undefined>(undefined);

   const { content, isLoading, error, refetch } = useGetQueryDetail<Aplikasi>({ endpoint, id });

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         onSubmit(value);
      },
   });

   const { onSubmit, isPending } = useSubmitData({ id, form, endpoint, refetchQuery: [[endpoint], [`${endpoint}/${id}`]] });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   useEffect(() => {
      if (isLoading || !id || content.id !== id || idTermuat.current === id) {
         return;
      }

      form.reset(keFormValues(content), { keepDefaultValues: true });
      idTermuat.current = id;
   }, [content, form, id, isLoading]);

   if (error) {
      return <GagalMemuat title="Data aplikasi" onRetry={() => void refetch()} />;
   }

   return (
      <Skeleton loading={isLoading} name="aplikasi_internal_forms">
         <CardForms title="Aplikasi Internal" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
            <BoneSuspense name="aplikasi_internal_forms_default_forms">
               <DefaultForms form={form} />
            </BoneSuspense>
         </CardForms>
      </Skeleton>
   );
}
