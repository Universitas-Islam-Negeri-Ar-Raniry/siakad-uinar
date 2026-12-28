import CardForms from "@/components/card-forms";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { lazy, useCallback } from "react";
import { appFormsValues, endpoint, transformPayload, type ContentOptions } from "./utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

const RiwayatPendidikanForms = lazy(() =>
   import("./components/riwayat-pendidikan").then((module) => ({
      default: module.RiwayatPendidikanForms,
   })),
);

export default function Index() {
   const form = useAppForm({
      defaultValues: appFormsValues,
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

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "options",
   });

   return (
      <Skeleton loading={isLoadingOptions} name="portal_mahasiswa_forms">
         <CardForms title="Mahasiswa" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
            <BoneSuspense name="portal_mahasiswa_forms_riwayat_pendidikan_forms">
               <RiwayatPendidikanForms form={form} contentOptions={contentOptions} disabled={false} />
            </BoneSuspense>
         </CardForms>
      </Skeleton>
   );
}
