import CardForms from "@/components/card-forms";
import { createFormData } from "@/hooks/create-formdata";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { mapInstansiToFormValues, type Instansi } from "@/lib/types/instansi";
import { Skeleton } from "boneyard-js/react";
import { useCallback, useEffect, useMemo } from "react";
import { useParams } from "react-router-dom";
import { defaultValues, endpoint, transformPayload, type ContentOptions } from "../../utils";
import { DefaultForms } from "../component/default-forms";

export default function Index() {
   const { id } = useParams();

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<Instansi>({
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
            endpoint: `${endpoint}/upload-mou`,
            files: () =>
               createFormData({
                  id_instansi: id,
                  file_mou: form.getFieldValue("file_mou"),
               }),
         },
      ],
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   const selectedWilayah = useMemo(
      () => (contentDetail?.wilayah ? [{ value: contentDetail.wilayah.id, label: String(contentDetail.wilayah.nama ?? contentDetail.wilayah.id) }] : []),
      [contentDetail],
   );

   useEffect(() => {
      if (isLoadingDetail || isLoadingOptions || !contentDetail) return;
      form.reset(
         {
            ...defaultValues,
            ...mapInstansiToFormValues(contentDetail),
            file_mou: null,
         },
         { keepDefaultValues: true },
      );

      return () => {};
   }, [contentDetail, form, isLoadingDetail, isLoadingOptions]);

   return (
      <Skeleton loading={isLoadingOptions || isLoadingDetail} name="data_pelengkap_mitra_daftar_mitra_forms">
         <CardForms title="Daftar Mitra" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
            <DefaultForms
               form={form}
               contentOptions={contentOptions}
               selectedWilayah={selectedWilayah}
               linkFileMou={contentDetail?.link_file_mou}
            />
         </CardForms>
      </Skeleton>
   );
}
