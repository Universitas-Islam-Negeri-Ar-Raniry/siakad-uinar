import CardForms from "@/components/card-forms";
import { PageTransition } from "@/components/page-transition";
import { createFormData } from "@/hooks/create-formdata";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { useSelectOptions } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { useCallback } from "react";
import { defaultValues, endpoint, transformPayload, type ContentOptions } from "../utils";
import { DefaultForms } from "./default-forms";

export default function Index() {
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
      form,
      endpoint,
      refetchQuery: [[endpoint]],
      uploads: [
         {
            endpoint: `${endpoint}/upload-template`,
            files: (response) =>
               createFormData({
                  id_syarat_seleksi: response.data?.id,
                  file_template: form.getFieldValue("file_template_upload"),
               }),
         },
      ],
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   return (
      <PageTransition>
         <Skeleton loading={isLoadingOptions} name="referensi_seleksi_syarat_seleksi_forms">
            <CardForms title="Syarat Seleksi" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
               <DefaultForms form={form} autoFocus fileTemplate="" linkFileTemplate="" optionsKelompokSyarat={optionsKelompokSyarat} />
            </CardForms>
         </Skeleton>
      </PageTransition>
   );
}
