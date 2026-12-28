import CardForms from "@/components/card-forms";
import { endpoint } from "../../utils";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { useCallback, useEffect } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import {
   kegiatanAkademikFormDefaults,
   mapKegiatanAkademikToFormValues,
   transformKegiatanAkademik,
   type KegiatanAkademik,
} from "@/lib/types/kegiatan_akademik";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, required } from "@/hooks/validation-schema";
import { useParams } from "react-router-dom";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";

export default function Index() {
   const { id } = useParams();

   const form = useAppForm({
      defaultValues: kegiatanAkademikFormDefaults,
      onSubmit: ({ value }) => onSubmit(transformKegiatanAkademik({ ...value })),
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

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<KegiatanAkademik>({
      endpoint,
      id,
   });

   useEffect(() => {
      if (!isLoadingDetail && contentDetail) {
         form.reset(mapKegiatanAkademikToFormValues(contentDetail), { keepDefaultValues: true });
      }

      return () => {};
   }, [contentDetail, form, isLoadingDetail]);

   if (isLoadingDetail) {
      return <div>loading...</div>;
   }

   return (
      <CardForms title="Kegiatan Akademik" endpoint={endpoint} isPending={isPending} onSaveClick={handleSubmit}>
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="kode"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="2" label="Kode" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="nama"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="10" label="Nama" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      </CardForms>
   );
}
