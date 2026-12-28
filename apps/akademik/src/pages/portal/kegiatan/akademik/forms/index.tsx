import CardForms from "@/components/card-forms";
import { endpoint } from "../utils";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { useCallback } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { kegiatanAkademikFormDefaults, transformKegiatanAkademik } from "@/lib/types/kegiatan_akademik";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, required } from "@/hooks/validation-schema";

export default function Index() {
   const form = useAppForm({
      defaultValues: kegiatanAkademikFormDefaults,
      onSubmit: ({ value }) => onSubmit(transformKegiatanAkademik({ ...value })),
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
