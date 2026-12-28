import CardForms from "@/components/card-forms";
import { PageTransition } from "@/components/page-transition";
import { FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { useCallback } from "react";
import { defaultValues, endpoint, transformPayload, type ContentOptions } from "../utils";
import { getFieldError } from "@/hooks/get-field-error";
import { useSelectOptions } from "@/lib/utils";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { Skeleton } from "boneyard-js/react";

export default function Index() {
   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "form-options",
   });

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

   const optionsJenjangPend = useSelectOptions(contentOptions?.jenjang_pend ?? [], "id", "nama");

   return (
      <PageTransition>
         <Skeleton loading={isLoadingOptions} name="referensi_pendidikan_jenis_institusi_forms">
            <CardForms title="Jenis Institusi" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
               <FieldSet>
                  <div className="space-y-1">
                     <FieldLegend>Informasi Jenis Institusi</FieldLegend>
                     <FieldDescription>Kolom bertanda * wajib diisi.</FieldDescription>
                  </div>
                  <FieldGroup className="gap-3">
                     <div className="row">
                        <form.AppField
                           name="nama"
                           validators={{
                              onChange: ({ value }) => composeValidators(required)(String(value)),
                           }}
                        >
                           {(field) => (
                              <field.Input
                                 label="Nama Jenis Institusi"
                                 col="8"
                                 required
                                 autoFocus
                                 placeholder="Contoh: SMA"
                                 error={getFieldError(field)}
                              />
                           )}
                        </form.AppField>
                        <form.AppField
                           name="id_jenjang_pend"
                           validators={{
                              onChange: ({ value }) =>
                                 composeValidators(required, (val) => notInList(val, optionsJenjangPend))(String(value)),
                           }}
                        >
                           {(field) => (
                              <field.Combobox
                                 label="Jenjang Pendidikan"
                                 col="4"
                                 required
                                 error={getFieldError(field)}
                                 options={optionsJenjangPend}
                              />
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
