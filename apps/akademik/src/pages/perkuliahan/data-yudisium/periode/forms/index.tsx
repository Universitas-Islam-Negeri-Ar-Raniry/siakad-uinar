import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { appformValues, endpoint, type FormsContentOptions } from "../utils";
import { lazy, useCallback, useEffect } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

const DefaultForms = lazy(() =>
   import("./component/default").then((module) => ({
      default: module.DefaultForms,
   })),
);
const SebaranProdi = lazy(() =>
   import("./component/sebaran-prodi").then((module) => ({
      default: module.SebaranProdi,
   })),
);

export default function Index() {
   const form = useAppForm({
      defaultValues: appformValues,
      onSubmit: ({ value }) => onSubmit({ ...value }),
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

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<FormsContentOptions>({
      endpoint,
      id: "options-forms",
   });

   useEffect(() => {
      if (isLoadingOptions || !contentOptions) return;

      form.reset(
         {
            ...appformValues,
            program_studi_yudisium:
               contentOptions?.program_studi?.map((item) => ({
                  ...item,
                  id_program_studi: String(item.id),
                  checked: false,
                  create_at: "",
                  update_at: "",
                  user_modified: "",
               })) ?? [],
         },
         { keepDefaultValues: true },
      );
   }, [form, contentOptions, isLoadingOptions]);

   return (
      <Skeleton loading={isLoadingOptions} name="perkuliahan_data_yudisium_periode_forms">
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
      </Skeleton>
   );
}
