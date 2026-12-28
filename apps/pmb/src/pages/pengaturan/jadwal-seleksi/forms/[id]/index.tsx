import CardForms from "@/components/card-forms";
import { PageTransition } from "@/components/page-transition";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { Skeleton } from "boneyard-js/react";
import { useCallback, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useFormOptions } from "../../component/use-form-options";
import { defaultValues, endpoint, mapDetailToFormValues, transformPayload, type JadwalSeleksiRow } from "../../utils";
import { DefaultForms } from "../default-forms";

export default function Index() {
   const { id } = useParams();

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<JadwalSeleksiRow>({
      endpoint,
      id,
   });

   const { isLoading: isLoadingOptions, optionsPeriodePendaftaran, optionsByPeriode } = useFormOptions();

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         onSubmit(transformPayload(value));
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
      if (isLoadingDetail || isLoadingOptions || !contentDetail?.id) return;
      form.reset(mapDetailToFormValues(contentDetail), { keepDefaultValues: true });
   }, [contentDetail, form, isLoadingDetail, isLoadingOptions]);

   return (
      <PageTransition>
         <Skeleton loading={isLoadingDetail || isLoadingOptions} name="pengaturan_jadwal_seleksi_forms">
            <CardForms title="Ubah Jadwal Seleksi" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
               <DefaultForms
                  form={form}
                  isLoadingOptions={isLoadingOptions}
                  optionsPeriodePendaftaran={optionsPeriodePendaftaran}
                  optionsByPeriode={optionsByPeriode}
               />
            </CardForms>
         </Skeleton>
      </PageTransition>
   );
}
