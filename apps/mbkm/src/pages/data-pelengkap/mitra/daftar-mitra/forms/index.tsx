import CardForms from "@/components/card-forms";
import { createFormData } from "@/hooks/create-formdata";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { Skeleton } from "boneyard-js/react";
import { useCallback } from "react";
import { defaultValues, endpoint, transformPayload, type ContentOptions } from "../utils";
import { DefaultForms } from "./component/default-forms";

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
      uploads: [
         {
            endpoint: `${endpoint}/upload-mou`,
            files: (response) =>
               createFormData({
                  id_instansi: response.data?.id,
                  file_mou: form.getFieldValue("file_mou"),
               }),
         },
      ],
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   return (
      <Skeleton loading={isLoadingOptions} name="data_pelengkap_mitra_daftar_mitra_forms">
         <CardForms title="Daftar Mitra" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
            <DefaultForms form={form} contentOptions={contentOptions} selectedWilayah={[]} linkFileMou={undefined} />
         </CardForms>
      </Skeleton>
   );
}
