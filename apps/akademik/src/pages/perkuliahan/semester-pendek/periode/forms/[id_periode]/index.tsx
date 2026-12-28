import CardForms from "@/components/card-forms";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { defaultValues, endpoint, transformPayload, type ContentOptions } from "../../utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { lazy, useCallback, useEffect } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { useParams } from "react-router-dom";
import { mapAturanSemesterPendekToFormValues, type AturanSemesterPendek } from "@/lib/types/aturan_semester_pendek";
import { mapPeriodeToFormValues } from "@/lib/types/periode";

const FormDetailPeriode = lazy(() =>
   import("../component/detail-periode").then((module) => ({
      default: module.FormDetailPeriode,
   })),
);
const FormDetailAturan = lazy(() =>
   import("../component/detail-aturan").then((module) => ({
      default: module.FormDetailAturan,
   })),
);

export default function Index() {
   const { id_periode } = useParams();

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<AturanSemesterPendek>({
      endpoint,
      id: id_periode,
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
      id: id_periode,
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
            ...mapAturanSemesterPendekToFormValues(contentDetail),
            periode: mapPeriodeToFormValues(contentDetail?.periode),
            tahun_ajaran: String(contentDetail?.id_periode).slice(0, -1),
         },
         { keepDefaultValues: true },
      );

      return () => {};
   }, [contentDetail, form, isLoadingDetail, isLoadingOptions]);

   return (
      <Skeleton loading={isLoadingOptions || isLoadingDetail} name="perkuliahan_semester_pendek_periode_forms">
         <CardForms title="Periode Semester Pendek" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
            <BoneSuspense name="perkuliahan_semester_pendek_periode_forms_form_detail_periode">
               <FormDetailPeriode form={form} contentOptions={contentOptions} />
            </BoneSuspense>
            <BoneSuspense className="mt-4" name="perkuliahan_semester_pendek_periode_forms_form_detail_aturan">
               <FormDetailAturan form={form} />
            </BoneSuspense>
         </CardForms>
      </Skeleton>
   );
}
