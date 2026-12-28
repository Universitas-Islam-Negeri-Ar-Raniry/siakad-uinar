import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { endpoint, type ContentOptionsForms } from "../../utils";
import { useCallback, useEffect } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { getFieldError } from "@/hooks/get-field-error";
import { useSelectOptions } from "@/lib/utils";
import { useParams } from "react-router-dom";
import { mapPertanyaanKuesionerToFormValues, type PertanyaanKuesioner } from "@/lib/types/pertanyaan_kuesioner";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { Skeleton } from "boneyard-js/react";

export default function Index() {
   const { id } = useParams();

   const form = useAppForm({
      defaultValues: {},
      onSubmit: ({ value }) => onSubmit(value),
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

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptionsForms>({
      endpoint,
      id: "forms-options",
   });

   const optionsKategori = useSelectOptions(contentOptions?.kategori_edom, "id", "nama");
   const optionsTingkatPend = useSelectOptions(contentOptions?.tingkat_pend, "id", "keterangan");

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<PertanyaanKuesioner>({
      endpoint,
      id,
   });

   useEffect(() => {
      if (isLoadingDetail || !contentDetail) return;
      form.reset(mapPertanyaanKuesionerToFormValues(contentDetail), { keepDefaultValues: true });
      return () => {};
   }, [contentDetail, form, isLoadingDetail]);

   return (
      <Skeleton loading={isLoadingOptions || isLoadingDetail} name="perkuliahan_kuesioner_pertanyaan_forms">
         <CardForms title="Pertanyaan Kuesioner" endpoint={endpoint} isPending={isPending} onSaveClick={handleSubmit}>
            <FieldSet>
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField
                        name="id_kategori_edom"
                        validators={{
                           onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsKategori))(String(value)),
                        }}
                     >
                        {(field) => <field.Select col="2" label="Kategori" error={getFieldError(field)} options={optionsKategori} />}
                     </form.AppField>
                     <form.AppField
                        name="id_tingkat_pend"
                        validators={{
                           onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsTingkatPend))(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Select col="2" label="Tingkat Pendidikan" error={getFieldError(field)} options={optionsTingkatPend} />
                        )}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField
                        name="pertanyaan"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => <field.TextArea label="Pertanyaan" error={getFieldError(field)} />}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </CardForms>
      </Skeleton>
   );
}
