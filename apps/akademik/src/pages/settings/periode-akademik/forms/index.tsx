import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { useCallback, useEffect } from "react";
import { endpoint, initDefaultValues, type FormValues } from "../utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { generateNextPeriode, getNamaPeriode } from "@/lib/utils";
import { transformPeriode } from "@/lib/types/periode";
import { composeValidators, required } from "@/hooks/validation-schema";
import { getFieldError } from "@/hooks/get-field-error";

export default function Index() {
   const form = useAppForm({
      defaultValues: initDefaultValues as FormValues,
      onSubmit: ({ value }) => {
         const payload = transformPeriode(value);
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

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<{
      last_periode: { id_periode: number };
   }>({
      endpoint,
      id: "options",
   });

   useEffect(() => {
      if (contentOptions?.last_periode) {
         const nextPeriode = generateNextPeriode(contentOptions.last_periode.id_periode);
         form.setFieldValue("id_periode", String(nextPeriode));
         form.setFieldValue("nama", getNamaPeriode(nextPeriode));
      }
   }, [contentOptions, form]);

   if (isLoadingOptions) {
      return <div>loading...</div>;
   }

   return (
      <CardForms title="Periode Akademik" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="id_periode"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="2" disabled={true} label="ID Periode" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="nama"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="2" disabled={true} label="Nama Periode" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="tanggal_awal_kuliah"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.DatePicker col="2" label="Tanggal Awal Kuliah" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="tanggal_akhir_kuliah"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.DatePicker col="2" label="Tanggal Akhir Kuliah" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="tanggal_awal_uts">
                     {(field) => <field.DatePicker col="2" label="Tanggal Awal UTS" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="tanggal_akhir_uts">
                     {(field) => <field.DatePicker col="2" label="Tanggal Akhir UTS" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      </CardForms>
   );
}
