import { FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { composeValidators, required } from "@/hooks/validation-schema";
import { Skeleton } from "boneyard-js/react";
import { useCallback, useEffect } from "react";
import { emptyKuesionerPendaftaran, kuesionerPendaftaranEndpoint, type KuesionerPendaftaranRow } from "../../../utils";
import { kuesionerRefetchQuery } from "./use-kuesioner";
import { KUESIONER_FORM_ID, useKuesionerForm, type KuesionerFormProps } from "./use-kuesioner-form";

/** Ubah satu kuesioner pada periode pendaftaran. */
export default function KuesionerFormUbah({
   idPeriodePendaftaran: id,
   idKuesionerPendaftaran,
   onSuccess,
   onPendingChange,
}: Readonly<KuesionerFormProps & { idKuesionerPendaftaran: string }>) {
   const { content: row, isLoading: isLoadingRow } = useGetQueryDetail<KuesionerPendaftaranRow>({
      endpoint: kuesionerPendaftaranEndpoint,
      id: idKuesionerPendaftaran,
   });

   const { isLoading: isLoadingOptions, isLoadingFormOptions, optionsKuesioner } = useKuesionerForm(id, idKuesionerPendaftaran);

   const form = useAppForm({
      defaultValues: emptyKuesionerPendaftaran,
      onSubmit: ({ value }) => {
         onSubmit({
            id_periode_pendaftaran: id,
            id_kuesioner_pmb: value.id_kuesioner_pmb,
         });
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id: idKuesionerPendaftaran,
      form,
      endpoint: kuesionerPendaftaranEndpoint,
      refetchQuery: kuesionerRefetchQuery,
      redirect: false,
      onSuccessCallback: ({ success }) => {
         if (success) onSuccess();
      },
   });

   // Tombol Simpan ada di header kartu detail, jadi status menyimpan diteruskan ke induk.
   useEffect(() => {
      onPendingChange(isPending);
      return () => onPendingChange(false);
   }, [isPending, onPendingChange]);

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   useEffect(() => {
      if (isLoadingRow || !row?.id) return;
      form.reset({ id_kuesioner_pmb: row.id_kuesioner_pmb }, { keepDefaultValues: true });
   }, [row, form, isLoadingRow]);

   return (
      <Skeleton loading={isLoadingRow || isLoadingOptions} name="pengaturan_periode_pendaftaran_detail_kuesioner_forms">
         <form
            id={KUESIONER_FORM_ID}
            onSubmit={(e) => {
               e.preventDefault();
               void handleSubmit();
            }}
         >
            <FieldSet>
               <div className="space-y-1">
                  <FieldLegend>Ubah Kuesioner</FieldLegend>
                  <FieldDescription>
                     Ganti kuesioner PMB yang diisi pendaftar pada periode ini. Kolom bertanda * wajib diisi.
                  </FieldDescription>
               </div>
               <FieldGroup className="gap-3">
                  <div className="row gap-y-3">
                     <form.AppField
                        name="id_kuesioner_pmb"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Combobox
                              label="Kuesioner"
                              col="12"
                              required
                              placeholder="Pilih kuesioner"
                              options={optionsKuesioner}
                              isLoading={isLoadingFormOptions}
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </form>
      </Skeleton>
   );
}
