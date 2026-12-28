import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { defaultValues, endpoint, transformPayload, type ContentOptions } from "../../utils";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useCallback, useEffect } from "react";
import { Skeleton } from "boneyard-js/react";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSelectOptions } from "@/lib/utils";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { useParams } from "react-router-dom";
import { mapPeriodeWisudaToFormValues, type PeriodeWisuda } from "@/lib/types/periode_wisuda";

export default function Index() {
   const { id } = useParams();

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<PeriodeWisuda>({
      endpoint,
      id,
   });

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "form-options",
   });

   const optionsPeriode = useSelectOptions(contentOptions?.periode ?? [], "id_periode", "nama");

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
      if (isLoadingDetail || !contentDetail) return;
      form.reset(
         {
            ...defaultValues,
            ...mapPeriodeWisudaToFormValues(contentDetail),
         },
         { keepDefaultValues: true },
      );

      return () => {};
   }, [contentDetail, form, isLoadingDetail]);

   return (
      <Skeleton loading={isLoadingOptions || isLoadingDetail} name="perkuliahan_data_wisuda_periode_forms">
         <CardForms title="Periode Wisuda" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
            <FieldSet>
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField
                        name="nama"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => <field.Input label="Nama Wisuda" col="4" error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField
                        name="id_periode"
                        validators={{
                           onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsPeriode))(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Combobox
                              label="Periode Wisuda"
                              col="2"
                              options={optionsPeriode}
                              error={getFieldError(field)}
                              disabled={true}
                           />
                        )}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </CardForms>
      </Skeleton>
   );
}
