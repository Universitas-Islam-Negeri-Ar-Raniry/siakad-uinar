import CardForms from "@/components/card-forms";
import { endpoint } from "../../utils";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { useCallback, useEffect } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import {
   kategoriKuesionerFormDefaults,
   mapKategoriKuesionerToFormValues,
   transformKategoriKuesioner,
   type KategoriKuesioner,
} from "@/lib/types/kategori_kuesioner";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, required } from "@/hooks/validation-schema";
import { useParams } from "react-router-dom";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";

export default function Index() {
   const { id } = useParams();

   const { content, isLoading } = useGetQueryDetail<KategoriKuesioner>({
      endpoint,
      id,
   });

   const form = useAppForm({
      defaultValues: kategoriKuesionerFormDefaults,
      onSubmit: ({ value }) => onSubmit(transformKategoriKuesioner({ ...value })),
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
      if (isLoading || !content) return;

      form.reset(mapKategoriKuesionerToFormValues(content), { keepDefaultValues: true });

      return () => {};
   }, [content, form, isLoading]);

   if (isLoading) {
      return <div>loading...</div>;
   }

   return (
      <CardForms title="Kategori Kuesioner Layanan" endpoint={endpoint} isPending={isPending} onSaveClick={handleSubmit}>
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="nama"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input label="Nama Kategori Kuesioner" error={getFieldError(field)} autoFocus={true} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      </CardForms>
   );
}
