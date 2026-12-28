import CardForms from "@/components/card-forms";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { lazy, useCallback } from "react";
import { defaultValues, endpoint, transformPayload, type ContentOptions } from "../utils";

const DataAktivitas = lazy(() => import("./component/data-aktivitas"));
const InstansiTujuan = lazy(() => import("./component/instansi-tujuan"));
const RincianAktivitas = lazy(() => import("./component/rincian-aktivitas"));

export default function Index() {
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
      form,
      endpoint,
      refetchQuery: [[endpoint]],
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   return (
      <Skeleton loading={isLoadingOptions} name="penawaran_mbkm_lowongan_forms">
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
