import CardForms from "@/components/card-forms";
import { PageTransition } from "@/components/page-transition";
import { FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { composeValidators, required } from "@/hooks/validation-schema";
import { mapAllPtToFormValues, type AllPt } from "@/lib/types/all_pt";
import { Skeleton } from "boneyard-js/react";
import { useCallback, useEffect } from "react";
import { useParams } from "react-router-dom";
import { defaultValues, endpoint, transformPayload } from "../../utils";

export default function Index() {
   const { id } = useParams();

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<AllPt>({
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
            ...mapAllPtToFormValues(contentDetail),
         },
         { keepDefaultValues: true },
      );
   }, [contentDetail, form, isLoadingDetail]);

   return (
      <PageTransition>
         <Skeleton loading={isLoadingDetail} name="referensi_pendidikan_perguruan_tinggi_forms">
            <CardForms title="Perguruan Tinggi" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
               <FieldSet>
                  <div className="space-y-1">
                     <FieldLegend>Informasi Perguruan Tinggi</FieldLegend>
                     <FieldDescription>Kolom bertanda * wajib diisi.</FieldDescription>
                  </div>
                  <FieldGroup className="gap-3">
                     <div className="row">
                        <form.AppField name="kode">
                           {(field) => <field.Input label="Kode" col="3" placeholder="Contoh: 001001" error={getFieldError(field)} />}
                        </form.AppField>
                        <form.AppField
                           name="nama"
                           validators={{
                              onChange: ({ value }) => composeValidators(required)(String(value)),
                           }}
                        >
                           {(field) => <field.Input label="Nama Perguruan Tinggi" col="6" required error={getFieldError(field)} />}
                        </form.AppField>
                        <form.AppField name="nama_singkat">
                           {(field) => (
                              <field.Input label="Nama Singkat" col="3" placeholder="Contoh: UIN Ar-Raniry" error={getFieldError(field)} />
                           )}
                        </form.AppField>
                     </div>
                  </FieldGroup>
               </FieldSet>
            </CardForms>
         </Skeleton>
      </PageTransition>
   );
}
