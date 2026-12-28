import CardForms from "@/components/card-forms";
import { PageTransition } from "@/components/page-transition";
import { FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { mapAllProdiToFormValues, type AllProdi } from "@/lib/types/all_prodi";
import { useSelectOptions } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { useCallback, useEffect } from "react";
import { useParams } from "react-router-dom";
import { defaultValues, endpoint, transformPayload, type ContentOptions } from "../../utils";

export default function Index() {
   const { id } = useParams();

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<AllProdi>({
      endpoint,
      id,
   });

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
      id,
      form,
      endpoint,
      refetchQuery: [[endpoint]],
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   const optionsJenjangPend = useSelectOptions(contentOptions?.jenjang_pend ?? [], "id", "nama");

   useEffect(() => {
      if (isLoadingDetail || isLoadingOptions || !contentDetail) return;
      form.reset(
         {
            ...defaultValues,
            ...mapAllProdiToFormValues(contentDetail),
         },
         { keepDefaultValues: true },
      );
   }, [contentDetail, form, isLoadingDetail, isLoadingOptions]);

   return (
      <PageTransition>
         <Skeleton loading={isLoadingOptions || isLoadingDetail} name="referensi_pendidikan_prodi_perguruan_tinggi_forms">
            <CardForms title="Prodi Perguruan Tinggi" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
               <FieldSet>
                  <div className="space-y-1">
                     <FieldLegend>Perguruan Tinggi</FieldLegend>
                     <FieldDescription>Program studi tetap berada di bawah perguruan tinggi asalnya.</FieldDescription>
                  </div>
                  <FieldGroup className="gap-3">
                     <div className="row">
                        <form.AppField name="kode_perguruan_tinggi">
                           {(field) => <field.Input label="Kode Perguruan Tinggi" col="3" disabled />}
                        </form.AppField>
                        <form.AppField name="nama_perguruan_tinggi">
                           {(field) => <field.Input label="Nama Perguruan Tinggi" col="9" disabled />}
                        </form.AppField>
                     </div>
                  </FieldGroup>
               </FieldSet>
               <FieldSet className="mt-4">
                  <div className="space-y-1">
                     <FieldLegend>Informasi Program Studi</FieldLegend>
                     <FieldDescription>Kolom bertanda * wajib diisi.</FieldDescription>
                  </div>
                  <FieldGroup className="gap-3">
                     <div className="row">
                        <form.AppField name="kode_program_studi">
                           {(field) => <field.Input label="Kode Program Studi" col="3" error={getFieldError(field)} />}
                        </form.AppField>
                        <form.AppField
                           name="nama_program_studi"
                           validators={{
                              onChange: ({ value }) => composeValidators(required)(String(value)),
                           }}
                        >
                           {(field) => <field.Input label="Nama Program Studi" col="9" required error={getFieldError(field)} />}
                        </form.AppField>
                     </div>
                     <div className="row">
                        <form.AppField
                           name="id_jenjang_pendidikan"
                           validators={{
                              onChange: ({ value }) => composeValidators((val) => notInList(val, optionsJenjangPend))(String(value)),
                           }}
                        >
                           {(field) => (
                              <field.Combobox
                                 label="Jenjang Pendidikan"
                                 col="6"
                                 error={getFieldError(field)}
                                 options={optionsJenjangPend}
                              />
                           )}
                        </form.AppField>
                        <form.AppField name="status">
                           {(field) => <field.Input label="Status" col="6" placeholder="Contoh: A" error={getFieldError(field)} />}
                        </form.AppField>
                     </div>
                  </FieldGroup>
               </FieldSet>
            </CardForms>
         </Skeleton>
      </PageTransition>
   );
}
