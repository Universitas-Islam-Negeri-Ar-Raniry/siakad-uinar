import CardForms from "@/components/card-forms";
import { PageTransition } from "@/components/page-transition";
import { FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { composeValidators, required } from "@/hooks/validation-schema";
import { mapNegaraToFormValues, type Negara } from "@/lib/types/negara";
import { Skeleton } from "boneyard-js/react";
import { useCallback, useEffect } from "react";
import { useParams } from "react-router-dom";
import { defaultValues, endpoint, transformPayload } from "../../utils";

export default function Index() {
   const { id } = useParams();

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<Negara>({
      endpoint,
      id,
   });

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
            ...mapNegaraToFormValues(contentDetail),
         },
         { keepDefaultValues: true },
      );
   }, [contentDetail, form, isLoadingDetail]);

   return (
      <PageTransition>
         <Skeleton loading={isLoadingDetail} name="referensi_wilayah_negara_forms">
            <CardForms title="Negara" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
               <FieldSet>
                  <div className="space-y-1">
                     <FieldLegend>Informasi Negara</FieldLegend>
                     <FieldDescription>
                        Kode negara <span className="font-mono font-medium text-foreground">{contentDetail?.id ?? id}</span> tidak dapat
                        diubah. Kolom bertanda * wajib diisi.
                     </FieldDescription>
                  </div>
                  <FieldGroup className="gap-3">
                     <div className="row">
                        <form.AppField
                           name="nama"
                           validators={{
                              onChange: ({ value }) => composeValidators(required)(String(value)),
                           }}
                        >
                           {(field) => <field.Input label="Nama Negara" col="6" required autoFocus error={getFieldError(field)} />}
                        </form.AppField>
                     </div>
                  </FieldGroup>
               </FieldSet>
            </CardForms>
         </Skeleton>
      </PageTransition>
   );
}
