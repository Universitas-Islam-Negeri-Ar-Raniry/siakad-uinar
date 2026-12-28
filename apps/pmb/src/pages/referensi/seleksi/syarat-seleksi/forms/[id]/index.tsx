import CardForms from "@/components/card-forms";
import { PageTransition } from "@/components/page-transition";
import { createFormData } from "@/hooks/create-formdata";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { useSelectOptions } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { useCallback, useEffect } from "react";
import { useParams } from "react-router-dom";
import {
   defaultValues,
   endpoint,
   mapDetailToFormValues,
   transformPayload,
   type ContentOptions,
   type SyaratSeleksiWithDetail,
} from "../../utils";
import { DefaultForms } from "../default-forms";

export default function Index() {
   const { id } = useParams();

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<SyaratSeleksiWithDetail>({
      endpoint,
      id,
   });

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "form-options",
   });

   const optionsKelompokSyarat = useSelectOptions(contentOptions?.kelompok_syarat ?? [], "id", "nama");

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
            endpoint: `${endpoint}/upload-template`,
            files: () =>
               createFormData({
                  id_syarat_seleksi: id,
                  file_template: form.getFieldValue("file_template_upload"),
               }),
         },
      ],
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   useEffect(() => {
      if (isLoadingDetail || isLoadingOptions || !contentDetail) return;
      form.reset(mapDetailToFormValues(contentDetail), { keepDefaultValues: true });
   }, [contentDetail, form, isLoadingDetail, isLoadingOptions]);

   return (
      <PageTransition>
         <Skeleton loading={isLoadingDetail || isLoadingOptions} name="referensi_seleksi_syarat_seleksi_forms">
            <CardForms title="Syarat Seleksi" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
               <DefaultForms
                  form={form}
                  autoFocus={false}
                  fileTemplate={contentDetail?.file_template ?? ""}
                  linkFileTemplate={contentDetail?.link_file_template ?? ""}
                  optionsKelompokSyarat={optionsKelompokSyarat}
               />
            </CardForms>
         </Skeleton>
      </PageTransition>
   );
}
