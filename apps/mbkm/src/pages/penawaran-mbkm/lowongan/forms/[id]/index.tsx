import CardForms from "@/components/card-forms";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { mapLowonganMbkmToFormValues, type LowonganMbkm } from "@/lib/types/lowongan_mbkm";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { lazy, useCallback, useEffect } from "react";
import { useParams } from "react-router-dom";
import { defaultValues, endpoint, transformPayload, type ContentOptions } from "../../utils";
import { decode } from "html-entities";

const DataAktivitas = lazy(() => import("../component/data-aktivitas"));
const InstansiTujuan = lazy(() => import("../component/instansi-tujuan"));
const RincianAktivitas = lazy(() => import("../component/rincian-aktivitas"));

export default function Index() {
   const { id } = useParams();

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<LowonganMbkm>({
      endpoint,
      id,
   });

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "form-options",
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
      if (isLoadingDetail || isLoadingOptions || !contentDetail) return;
      form.reset(
         {
            ...defaultValues,
            ...mapLowonganMbkmToFormValues(contentDetail),
            deskripsi: decode(contentDetail?.deskripsi),
            capaian_dan_materi: decode(contentDetail?.capaian_dan_materi),
         },
         { keepDefaultValues: true },
      );

      return () => {};
   }, [contentDetail, form, isLoadingDetail, isLoadingOptions]);

   return (
      <Skeleton loading={isLoadingOptions || isLoadingDetail} name="penawaran_mbkm_lowongan_forms">
         <CardForms title="Lowongan MBKM" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
            <BoneSuspense name="penawaran_mbkm_lowongan_forms_data_aktivitas">
               <DataAktivitas form={form} contentOptions={contentOptions} />
            </BoneSuspense>
            <BoneSuspense className="mt-4" name="penawaran_mbkm_lowongan_forms_instansi_tujuan">
               <InstansiTujuan form={form} contentOptions={contentOptions} />
            </BoneSuspense>
            <BoneSuspense className="mt-4" name="penawaran_mbkm_lowongan_forms_rincian_aktivitas">
               <RincianAktivitas form={form} />
            </BoneSuspense>
         </CardForms>
      </Skeleton>
   );
}
