import CardForms from "@/components/card-forms";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { appFormValues, endpoint, transformPayload, type ContentOptions } from "../../utils";
import { lazy, useCallback, useEffect } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useParams } from "react-router-dom";
import { mapTugasAkhirToFormValues, type TugasAkhir } from "@/lib/types/tugas_akhir";
import { decode } from "html-entities";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

const DefaultForms = lazy(() =>
   import("../component/default").then((module) => ({
      default: module.DefaultForms,
   })),
);

export default function Index() {
   const { id } = useParams();

   const form = useAppForm({
      defaultValues: appFormValues,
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
      id: "options-form",
   });

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<TugasAkhir>({
      endpoint,
      id,
   });

   useEffect(() => {
      if (isLoadingDetail || !contentDetail) return;
      form.reset(
         {
            ...appFormValues,
            ...mapTugasAkhirToFormValues(contentDetail),
            judul: decode(contentDetail?.judul) ?? "",
            judul_en: decode(contentDetail?.judul_en) ?? "",
            abstrak: decode(contentDetail?.abstrak) ?? "",
         },
         { keepDefaultValues: true },
      );

      return () => {};
   }, [contentDetail, form, isLoadingDetail]);

   return (
      <Skeleton loading={isLoadingOptions || isLoadingDetail} name="perkuliahan_data_tugas_akhir_daftar_forms">
         <CardForms title="Daftar Tugas Akhir" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
            <BoneSuspense name="perkuliahan_data_tugas_akhir_daftar_forms_default_forms">
               <DefaultForms form={form} contentOptions={contentOptions} contentDetail={contentDetail} />
            </BoneSuspense>
         </CardForms>
      </Skeleton>
   );
}
