import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { endpoint } from "../../utils";
import {
   mapUnsurNilaiTugasAkhirToFormValues,
   transformUnsurNilaiTugasAkhir,
   unsurNilaiTugasAkhirFormDefaults,
   type UnsurNilaiTugasAkhir,
} from "@/lib/types/unsur_nilai_tugas_akhir";
import { useCallback, useEffect } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, required } from "@/hooks/validation-schema";
import { useParams } from "react-router-dom";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";

export default function Index() {
   const { id } = useParams();

   const form = useAppForm({
      defaultValues: unsurNilaiTugasAkhirFormDefaults,
      onSubmit: ({ value }) => {
         const payload = transformUnsurNilaiTugasAkhir({ ...value });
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

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<UnsurNilaiTugasAkhir>({
      endpoint,
      id,
   });

   useEffect(() => {
      if (isLoadingDetail || !contentDetail) return;
      form.reset(
         {
            ...mapUnsurNilaiTugasAkhirToFormValues(contentDetail),
         },
         { keepDefaultValues: true },
      );
      return () => {};
   }, [contentDetail, form, isLoadingDetail]);

   if (isLoadingDetail) {
      return <div>loading...</div>;
   }

   return (
      <CardForms title="Unsur Nilai Tugas Akhir" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="kode"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input label="Kode Unsur Nilai" autoFocus={true} col="2" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="nama"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input label="Nama Unsur Nilai" col="10" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      </CardForms>
   );
}
