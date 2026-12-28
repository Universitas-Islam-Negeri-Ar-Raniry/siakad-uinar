import CardForms from "@/components/card-forms";
import { PageTransition } from "@/components/page-transition";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { mapMataPelajaranSeleksiToFormValues, type MataPelajaranSeleksi } from "@/lib/types/mata_pelajaran_seleksi";
import { Skeleton } from "boneyard-js/react";
import { useCallback, useEffect } from "react";
import { useParams } from "react-router-dom";
import { defaultValues, endpoint, transformPayload } from "../../utils";
import { DefaultForms } from "../default-forms";

export default function Index() {
   const { id } = useParams();

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<MataPelajaranSeleksi>({
      endpoint,
      id,
   });

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         const payload = transformPayload(value);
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

   useEffect(() => {
      if (isLoadingDetail || !contentDetail) return;
      form.reset(
         {
            ...defaultValues,
            ...mapMataPelajaranSeleksiToFormValues(contentDetail),
         },
         { keepDefaultValues: true },
      );
   }, [contentDetail, form, isLoadingDetail]);

   return (
      <PageTransition>
         <Skeleton loading={isLoadingDetail} name="referensi_seleksi_mata_pelajaran_forms">
            <CardForms title="Mata Pelajaran" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
               <DefaultForms form={form} autoFocus={false} />
            </CardForms>
         </Skeleton>
      </PageTransition>
   );
}
