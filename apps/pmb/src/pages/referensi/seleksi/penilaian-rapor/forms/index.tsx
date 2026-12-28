import CardForms from "@/components/card-forms";
import { PageTransition } from "@/components/page-transition";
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
      form,
      endpoint,
      refetchQuery: [[endpoint]],
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   return (
      <PageTransition>
         <Skeleton loading={isLoadingOptions} name="referensi_seleksi_penilaian_rapor_forms">
            <CardForms title="Penilaian Rapor" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
               <DefaultForms
                  form={form}
                  autoFocus
                  optionsJenisPenilaianRapor={optionsJenisPenilaianRapor}
                  optionsMataPelajaran={optionsMataPelajaran}
               />
            </CardForms>
         </Skeleton>
      </PageTransition>
   );
}
