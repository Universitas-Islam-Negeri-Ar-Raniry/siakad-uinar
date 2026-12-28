import CardForms from "@/components/card-forms";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { defaultValues, endpoint, transformPayload, type ContentOptions } from "../../utils";
import { lazy, useCallback, useEffect } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { useParams } from "react-router-dom";
import { mapKelompokAktivitasMahasiswaToFormValues, type KelompokAktivitasMahasiswa } from "@/lib/types/kelompok_aktivitas_mahasiswa";

const DefaultForm = lazy(() =>
   import("../component/default-form").then((module) => ({
      default: module.DefaultForm,
   })),
);

export default function Index() {
   const { id } = useParams();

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

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "form-options",
   });

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<KelompokAktivitasMahasiswa>({
      endpoint,
      id,
   });

   useEffect(() => {
      if (isLoadingOptions || isLoadingDetail || !contentDetail) return;
      form.reset(
         {
            ...defaultValues,
            ...mapKelompokAktivitasMahasiswaToFormValues(contentDetail),
         },
         { keepDefaultValues: true },
      );

      return () => {};
   }, [contentDetail, form, isLoadingDetail, isLoadingOptions]);

   return (
      <Skeleton loading={isLoadingOptions || isLoadingDetail} name="kemahasiswaan_aktivitas_kelompok_aktivitas_forms">
         <CardForms title="Kelompok Aktivitas" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
            <BoneSuspense name="kemahasiswaan_aktivitas_kelompok_aktivitas_forms_default_form">
               <DefaultForm form={form} contentOptions={contentOptions} />
            </BoneSuspense>
         </CardForms>
      </Skeleton>
   );
}
