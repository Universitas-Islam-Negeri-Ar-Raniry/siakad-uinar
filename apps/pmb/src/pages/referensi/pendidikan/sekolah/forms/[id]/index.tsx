import CardForms from "@/components/card-forms";
import { PageTransition } from "@/components/page-transition";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { mapSekolahToFormValues, type Sekolah } from "@/lib/types/sekolah";
import { useSelectOptions } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { useCallback, useEffect } from "react";
import { useParams } from "react-router-dom";
import { defaultValues, endpoint, transformPayload, useKecamatanOptions, type ContentOptions } from "../../utils";
import { DefaultForms } from "../default-forms";

export default function Index() {
   const { id } = useParams();

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<Sekolah>({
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

   const optionsJenisSekolah = useSelectOptions(contentOptions?.jenis_sekolah ?? [], "id", "nama");
   const { optionsKecamatan, isLoadingKecamatan, setCariKecamatan } = useKecamatanOptions(contentDetail?.wilayah);

   useEffect(() => {
      if (isLoadingDetail || isLoadingOptions || !contentDetail) return;
      form.reset(
         {
            ...defaultValues,
            ...mapSekolahToFormValues(contentDetail),
         },
         { keepDefaultValues: true },
      );
   }, [contentDetail, form, isLoadingDetail, isLoadingOptions]);

   return (
      <PageTransition>
         <Skeleton loading={isLoadingOptions || isLoadingDetail} name="referensi_pendidikan_sekolah_forms">
            <CardForms title="Sekolah" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
               <DefaultForms
                  form={form}
                  autoFocus={false}
                  optionsJenisSekolah={optionsJenisSekolah}
                  optionsKecamatan={optionsKecamatan}
                  isLoadingKecamatan={isLoadingKecamatan}
                  onSearchKecamatan={setCariKecamatan}
               />
            </CardForms>
         </Skeleton>
      </PageTransition>
   );
}
