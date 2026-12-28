import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { appformValues, endpoint, type FormsContentOptions } from "../../utils";
import { lazy, useCallback, useEffect } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useParams } from "react-router-dom";
import { mapPeriodeYudisiumToFormValues, type PeriodeYudisium } from "@/lib/types/periode_yudisium";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { isNotEmpty } from "@/lib/utils";

const DefaultForms = lazy(() =>
   import("../component/default").then((module) => ({
      default: module.DefaultForms,
   })),
);
const SebaranProdi = lazy(() =>
   import("../component/sebaran-prodi").then((module) => ({
      default: module.SebaranProdi,
   })),
);

export default function Index() {
   const { id: id_periode_yudisium } = useParams();

   const form = useAppForm({
      defaultValues: appformValues,
      onSubmit: ({ value }) => onSubmit({ ...value }),
   });

   const { onSubmit, isPending } = useSubmitData({
      id: id_periode_yudisium,
      form,
      endpoint,
      refetchQuery: [[endpoint]],
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<FormsContentOptions>({
      endpoint,
      id: "options-forms",
   });

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<PeriodeYudisium>({
      endpoint,
      id: id_periode_yudisium,
   });

   useEffect(() => {
      if ((isLoadingDetail && isLoadingOptions) || !contentDetail) return;

      form.reset(
         {
            ...appformValues,
            ...mapPeriodeYudisiumToFormValues(contentDetail),
            program_studi_yudisium:
               contentOptions?.program_studi?.map((item) => ({
                  ...item,
                  id_program_studi: String(item.id),
                  checked: isNotEmpty(contentDetail)
                     ? Boolean(contentDetail?.program_studi_yudisium?.find((e) => e.id_program_studi === item.id))
                     : false,
                  create_at: "",
                  update_at: "",
                  user_modified: "",
               })) ?? [],
         },
         { keepDefaultValues: true },
      );

      return () => {};
   }, [contentDetail, contentOptions?.program_studi, form, isLoadingDetail, isLoadingOptions]);

   return (
      <Skeleton loading={isLoadingOptions || isLoadingDetail} name="perkuliahan_data_yudisium_periode_forms">
         {isNotEmpty(contentDetail) && (
            <CardForms title="Periode Yudisium" endpoint={endpoint} isPending={isPending} onSaveClick={handleSubmit}>
               <FieldSet>
                  <FieldGroup className="gap-3">
                     <BoneSuspense name="perkuliahan_data_yudisium_periode_forms_default_forms">
                        <DefaultForms form={form} contentOptions={contentOptions} />
                     </BoneSuspense>
                     <BoneSuspense name="perkuliahan_data_yudisium_periode_forms_sebaran_prodi">
                        <SebaranProdi form={form} />
                     </BoneSuspense>
                  </FieldGroup>
               </FieldSet>
            </CardForms>
         )}
      </Skeleton>
   );
}
