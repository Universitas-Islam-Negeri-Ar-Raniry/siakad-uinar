import CardForms from "@/components/card-forms";
import { PageTransition } from "@/components/page-transition";
import { FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { useCallback } from "react";
import { defaultValues, endpoint, optionsIpc, transformPayload } from "../utils";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { Skeleton } from "boneyard-js/react";

export default function Index() {
   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         const payload = transformPayload(value);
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
      <PageTransition>
         <Skeleton loading={false} name="referensi_pendaftar_jenis_program_forms">
            <CardForms title="Jenis Program" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
               <FieldSet>
                  <div className="space-y-1">
                     <FieldLegend>Informasi Jenis Program</FieldLegend>
                     <FieldDescription>Kolom bertanda * wajib diisi.</FieldDescription>
                  </div>
                  <FieldGroup className="gap-3">
                     <div className="row">
                        <form.AppField
                           name="kode"
                           validators={{
                              onChange: ({ value }) => composeValidators(required)(String(value)),
                           }}
                        >
                           {(field) => (
                              <field.Input label="Kode" col="3" required autoFocus placeholder="Contoh: S1" error={getFieldError(field)} />
                           )}
                        </form.AppField>
                        <form.AppField
                           name="nama"
                           validators={{
                              onChange: ({ value }) => composeValidators(required)(String(value)),
                           }}
                        >
                           {(field) => (
                              <field.Input
                                 label="Nama Jenis Program"
                                 col="6"
                                 required
                                 placeholder="Contoh: Sarjana"
                                 error={getFieldError(field)}
                              />
                           )}
                        </form.AppField>
                        <form.AppField
                           name="ipc"
                           validators={{
                              onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsIpc))(String(value)),
                           }}
                        >
                           {(field) => <field.Select label="IPC" col="3" required options={optionsIpc} error={getFieldError(field)} />}
                        </form.AppField>
                     </div>
                  </FieldGroup>
               </FieldSet>
            </CardForms>
         </Skeleton>
      </PageTransition>
   );
}
