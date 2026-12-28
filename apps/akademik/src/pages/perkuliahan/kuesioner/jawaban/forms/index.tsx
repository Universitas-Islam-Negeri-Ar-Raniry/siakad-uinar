import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { endpoint, type ContentOptionsForms } from "../utils";
import { pilihanJawabanKuesionerFormDefaults, transformPilihanJawabanKuesioner } from "@/lib/types/pilihan_jawaban_kuesioner";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useEffect } from "react";
import { useSelectOptions } from "@/lib/utils";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { Skeleton } from "boneyard-js/react";

export default function Index() {
   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptionsForms>({
      endpoint,
      id: "options-forms",
   });

   const optionsTingkatPend = useSelectOptions(contentOptions?.tingkat_pend, "id", "keterangan");

   const form = useAppForm({
      defaultValues: pilihanJawabanKuesionerFormDefaults,
      onSubmit: ({ value }) => {
         const payload = transformPilihanJawabanKuesioner({ ...value });
         onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      form,
      endpoint,
      refetchQuery: [[endpoint]],
   });

   useEffect(() => {
      if (isLoadingOptions || !contentOptions) return;

      form.reset(
         {
            ...pilihanJawabanKuesionerFormDefaults,
            id_periode: String(contentOptions.periode_aktif.id_periode),
         },
         { keepDefaultValues: true },
      );

      return () => {};
   }, [contentOptions, form, isLoadingOptions]);

   return (
      <Skeleton loading={isLoadingOptions} name="perkuliahan_kuesioner_jawaban_forms">
         <CardForms title="Pilihan Jawaban Kuesioner" endpoint={endpoint} onSaveClick={form.handleSubmit} isPending={isPending}>
            <FieldSet>
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField
                        name="id_tingkat_pend"
                        validators={{
                           onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsTingkatPend))(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Select col="2" label="Tingkat Pendidikan" options={optionsTingkatPend} error={getFieldError(field)} />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="jawaban"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => <field.Input col="8" label="Jawaban" error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField
                        name="nilai"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => <field.Input col="2" label="Nilai" type="number" error={getFieldError(field)} />}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </CardForms>
      </Skeleton>
   );
}
