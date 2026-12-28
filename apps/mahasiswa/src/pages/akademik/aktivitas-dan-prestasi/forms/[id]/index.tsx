import CardForms from "@/components/card-forms";
import { createFormData } from "@/hooks/create-formdata";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import type { AktivitasPrestasi } from "@/lib/types/aktivitas_prestasi";
import { Skeleton } from "boneyard-js/react";
import { useCallback, useEffect } from "react";
import { useParams } from "react-router-dom";
import { defaultValues, endpoint, mapDetailToFormValues, transformPayload, uploadDokumenEndpoint, type ContentOptions } from "../../utils";
import { DefaultForms } from "../component/default-forms";

export default function Index() {
   const { id } = useParams();

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<AktivitasPrestasi>({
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
      uploads: [
         {
            endpoint: uploadDokumenEndpoint(String(id)),
            files: () => createFormData({ dokumen_pendukung: form.getFieldValue("nama_dokumen_pendukung") }),
         },
      ],
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   useEffect(() => {
      if (isLoadingDetail || isLoadingOptions || !contentDetail?.id) return;

      form.reset(
         {
            ...defaultValues,
            ...mapDetailToFormValues(contentDetail),
         },
         { keepDefaultValues: true },
      );
   }, [contentDetail, form, isLoadingDetail, isLoadingOptions]);

   return (
      <Skeleton loading={isLoadingDetail || isLoadingOptions} name="akademik_aktivitas_dan_prestasi_forms">
         <CardForms title="Aktivitas & Prestasi" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
            <DefaultForms
               form={form}
               contentOptions={contentOptions}
               dokumenSaatIni={
                  contentDetail?.link_dokumen_pendukung
                     ? { nama: contentDetail.nama_dokumen_pendukung, link: contentDetail.link_dokumen_pendukung }
                     : null
               }
            />
         </CardForms>
      </Skeleton>
   );
}
