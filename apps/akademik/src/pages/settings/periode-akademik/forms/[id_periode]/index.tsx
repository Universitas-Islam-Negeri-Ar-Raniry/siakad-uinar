import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { useCallback, useEffect } from "react";
import { endpoint, initDefaultValues, type FormValues } from "../../utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { mapPeriodeToFormValues, transformPeriode, type Periode } from "@/lib/types/periode";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { getFieldError } from "@/hooks/get-field-error";
import { useParams } from "react-router-dom";
import { enumToLabel, useSelectOptions } from "@/lib/utils";
import { IsAktifStatusEnum } from "@/lib/types/isaktifstatusenum";

export default function Index() {
   const { id_periode } = useParams();

   const optionsStatus = useSelectOptions(
      Object.keys(IsAktifStatusEnum).map((item) => ({
         value: item,
         label: enumToLabel(item),
      })),
      "value",
      "label",
   );

   const form = useAppForm({
      defaultValues: initDefaultValues as FormValues,
      onSubmit: ({ value }) => {
         const payload = transformPeriode(value);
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

   const { content: contentDetail, isLoading: isLoadingEdit } = useGetQueryDetail<Periode>({
      endpoint,
      id: id_periode,
   });

   useEffect(() => {
      if (isLoadingEdit || !contentDetail) return;

      form.reset(
         {
            ...initDefaultValues,
            ...mapPeriodeToFormValues(contentDetail),
         },
         { keepDefaultValues: true },
      );

      return () => {};
   }, [contentDetail, form, isLoadingEdit]);

   if (isLoadingEdit) {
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
               <div className="row">
                  <form.AppField
                     name="status"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsStatus))(String(value)),
                     }}
                  >
                     {(field) => <field.Select col="2" label="Status" error={getFieldError(field)} options={optionsStatus} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      </CardForms>
   );
}
