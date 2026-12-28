import CardForms from "@/components/card-forms";
import { PageTransition } from "@/components/page-transition";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { mapPenilaianRaporToFormValues } from "@/lib/types/penilaian_rapor";
import { useSelectOptions } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { useCallback, useEffect } from "react";
import { useParams } from "react-router-dom";
import { defaultValues, endpoint, transformPayload, type ContentOptions, type PenilaianRaporRow } from "../../utils";
import { DefaultForms } from "../default-forms";

export default function Index() {
   const { id } = useParams();

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<PenilaianRaporRow>({
      endpoint,
      id,
   });

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "form-options",
   });

   const optionsJenisPenilaianRapor = useSelectOptions(contentOptions?.jenis_penilaian_rapor ?? [], "id", "nama");
   const optionsMataPelajaran = useSelectOptions(contentOptions?.mata_pelajaran_seleksi ?? [], "id", "nama");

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
            ...mapPenilaianRaporToFormValues(contentDetail),
         },
         { keepDefaultValues: true },
      );
   }, [contentDetail, form, isLoadingDetail, isLoadingOptions]);

   return (
      <PageTransition>
         <Skeleton loading={isLoadingDetail || isLoadingOptions} name="referensi_seleksi_penilaian_rapor_forms">
            <CardForms title="Penilaian Rapor" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
               <DefaultForms
                  form={form}
                  autoFocus={false}
                  optionsJenisPenilaianRapor={optionsJenisPenilaianRapor}
                  optionsMataPelajaran={optionsMataPelajaran}
               />
            </CardForms>
         </Skeleton>
      </PageTransition>
   );
}
