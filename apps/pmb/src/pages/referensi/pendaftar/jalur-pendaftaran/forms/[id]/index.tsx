import CardForms from "@/components/card-forms";
import { PageTransition } from "@/components/page-transition";
import { FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { useCallback, useEffect } from "react";
import { defaultValues, endpoint, transformPayload, type ContentOptions } from "../../utils";
import { getFieldError } from "@/hooks/get-field-error";
import { useSelectOptions } from "@/lib/utils";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { Skeleton } from "boneyard-js/react";
import { useParams } from "react-router-dom";
import { mapJalurPendaftaranToFormValues, type JalurPendaftaran } from "@/lib/types/jalur_pendaftaran";

export default function Index() {
   const { id } = useParams();

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<JalurPendaftaran>({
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

   const optionsJalurMasuk = useSelectOptions(contentOptions?.jalur_masuk ?? [], "id", "nama");
   const optionsJenisPendaftaran = useSelectOptions(contentOptions?.jenis_pendaftaran ?? [], "id", "nama");

   useEffect(() => {
      if (isLoadingDetail || isLoadingOptions || !contentDetail) return;
      form.reset(
         {
            ...defaultValues,
            ...mapJalurPendaftaranToFormValues(contentDetail),
         },
         { keepDefaultValues: true },
      );
   }, [contentDetail, form, isLoadingDetail, isLoadingOptions]);

   return (
      <PageTransition>
         <Skeleton loading={isLoadingOptions || isLoadingDetail} name="referensi_pendaftar_jalur_pendaftaran_forms">
            <CardForms title="Jalur Pendaftaran" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
               <FieldSet>
                  <div className="space-y-1">
                     <FieldLegend>Informasi Jalur Pendaftaran</FieldLegend>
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
                                 label="Nama Jalur Pendaftaran"
                                 col="12"
                                 required
                                 placeholder="Contoh: SNBP"
                                 error={getFieldError(field)}
                              />
                           )}
                        </form.AppField>
                     </div>
                     <div className="row">
                        <form.AppField
                           name="id_jalur_masuk"
                           validators={{
                              onChange: ({ value }) =>
                                 composeValidators(required, (val) => notInList(val, optionsJalurMasuk))(String(value)),
                           }}
                        >
                           {(field) => (
                              <field.Combobox
                                 label="Jalur Masuk"
                                 col="6"
                                 required
                                 error={getFieldError(field)}
                                 options={optionsJalurMasuk}
                              />
                           )}
                        </form.AppField>
                        <form.AppField
                           name="id_jenis_pendaftaran"
                           validators={{
                              onChange: ({ value }) =>
                                 composeValidators(required, (val) => notInList(val, optionsJenisPendaftaran))(String(value)),
                           }}
                        >
                           {(field) => (
                              <field.Combobox
                                 label="Jenis Pendaftaran"
                                 col="6"
                                 required
                                 error={getFieldError(field)}
                                 options={optionsJenisPendaftaran}
                              />
                           )}
                        </form.AppField>
                     </div>
                     <div className="row">
                        <form.AppField name="keterangan">
                           {(field) => (
                              <field.TextArea
                                 label="Keterangan"
                                 col="12"
                                 placeholder="Keterangan tambahan (opsional)"
                                 className="border-border bg-transparent"
                                 error={getFieldError(field)}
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
