import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { endpoint } from "../utils";
import { useCallback } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { tahapTugasAkhirFormDefaults, transformTahapTugasAkhir } from "@/lib/types/tahap_tugas_akhir";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, required } from "@/hooks/validation-schema";

export default function Index() {
   const form = useAppForm({
      defaultValues: tahapTugasAkhirFormDefaults,
      onSubmit: ({ value }) => {
         const payload = transformTahapTugasAkhir({ ...value });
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

   return (
      <CardForms title="Tahap Tugas Akhir" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="nama"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input label="Nama Tahap Tugas Akhir" autoFocus={true} error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      </CardForms>
   );
}
