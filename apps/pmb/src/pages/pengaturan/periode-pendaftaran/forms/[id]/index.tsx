import CardForms from "@/components/card-forms";
import { PageTransition } from "@/components/page-transition";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { Skeleton } from "boneyard-js/react";
import { useCallback, useEffect } from "react";
import { useLocation, useParams } from "react-router-dom";
import { defaultValues, endpoint, mapDetailToFormValues, transformPayload, type PeriodePendaftaranRow } from "../../utils";
import { DefaultForms } from "../default-forms";
import { useFormOptions } from "../use-form-options";

export default function Index() {
   const { id } = useParams();
   const { hash } = useLocation();

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<PeriodePendaftaranRow>({
      endpoint,
      id,
   });

   const { options, isLoading: isLoadingOptions } = useFormOptions();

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
      form.reset(mapDetailToFormValues(contentDetail), { keepDefaultValues: true });
   }, [contentDetail, form, isLoadingDetail, isLoadingOptions]);

   // Dari tombol "Ubah" halaman detail: gulir ke bagian sesuai hash setelah data siap dirender.
   useEffect(() => {
      if (!hash || isLoadingDetail || isLoadingOptions) return;
      const frame = requestAnimationFrame(() => {
         document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      return () => cancelAnimationFrame(frame);
   }, [hash, isLoadingDetail, isLoadingOptions]);

   return (
      <PageTransition>
         <Skeleton loading={isLoadingOptions || isLoadingDetail} name="pengaturan_periode_pendaftaran_forms">
            <CardForms title="Periode Pendaftaran" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
               <DefaultForms form={form} {...options} />
            </CardForms>
         </Skeleton>
      </PageTransition>
   );
}
