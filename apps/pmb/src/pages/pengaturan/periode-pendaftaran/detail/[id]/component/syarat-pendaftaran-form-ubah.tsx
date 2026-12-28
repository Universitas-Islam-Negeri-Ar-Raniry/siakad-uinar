import { FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { useStore } from "@tanstack/react-form";
import { Skeleton } from "boneyard-js/react";
import { useCallback, useEffect, useMemo } from "react";
import {
   emptySyaratPendaftaran,
   optionsWajibSyarat,
   syaratPendaftaranEndpoint,
   type SyaratPendaftaranFormValue,
   type SyaratPendaftaranRow,
} from "../../../utils";
import { syaratPendaftaranRefetchQuery } from "./use-syarat-pendaftaran";
import { SYARAT_PENDAFTARAN_FORM_ID, useSyaratPendaftaranForm, type SyaratPendaftaranFormProps } from "./use-syarat-pendaftaran-form";

const toFormValues = (row: SyaratPendaftaranRow): SyaratPendaftaranFormValue => ({
   id_jenis_syarat_seleksi: row.id_jenis_syarat_seleksi,
   id_syarat_seleksi: row.id_syarat_seleksi,
   wajib: row.wajib,
});

/** Ubah satu syarat pendaftaran pada periode pendaftaran. */
export default function SyaratPendaftaranFormUbah({
   idPeriodePendaftaran: id,
   idSyaratPendaftaran,
   onSuccess,
   onPendingChange,
}: Readonly<SyaratPendaftaranFormProps & { idSyaratPendaftaran: string }>) {
   const { content: row, isLoading: isLoadingRow } = useGetQueryDetail<SyaratPendaftaranRow>({
      endpoint: syaratPendaftaranEndpoint,
      id: idSyaratPendaftaran,
   });

   const {
      isLoading: isLoadingOptions,
      isLoadingFormOptions,
      optionsJenisSyarat,
      getUsedSyaratSeleksi,
      getOptionsSyaratSeleksi,
   } = useSyaratPendaftaranForm(id, idSyaratPendaftaran);

   const form = useAppForm({
      defaultValues: emptySyaratPendaftaran,
      onSubmit: ({ value }) => {
         onSubmit({
            id_periode_pendaftaran: id,
            id_jenis_syarat_seleksi: value.id_jenis_syarat_seleksi,
            id_syarat_seleksi: value.id_syarat_seleksi,
            wajib: value.wajib,
         });
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id: idSyaratPendaftaran,
      form,
      endpoint: syaratPendaftaranEndpoint,
      refetchQuery: syaratPendaftaranRefetchQuery,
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
      form.reset(toFormValues(row), { keepDefaultValues: true });
   }, [row, form, isLoadingRow]);

   const idJenisSyaratTerpilih = useStore(form.store, (state) => state.values.id_jenis_syarat_seleksi);
   const optionsSyaratSeleksi = useMemo(
      () => getOptionsSyaratSeleksi(idJenisSyaratTerpilih),
      [getOptionsSyaratSeleksi, idJenisSyaratTerpilih],
   );

   return (
      <Skeleton loading={isLoadingRow || isLoadingOptions} name="pengaturan_periode_pendaftaran_detail_syarat_pendaftaran_forms">
         <form
            id={SYARAT_PENDAFTARAN_FORM_ID}
            onSubmit={(e) => {
               e.preventDefault();
               void handleSubmit();
            }}
         >
            <FieldSet>
               <div className="space-y-1">
                  <FieldLegend>Ubah Syarat Pendaftaran</FieldLegend>
                  <FieldDescription>Atur jenis syarat, syarat seleksi, dan status wajibnya. Kolom bertanda * wajib diisi.</FieldDescription>
               </div>
               <FieldGroup className="gap-3">
                  <div className="row gap-y-3">
                     <form.AppField
                        name="id_jenis_syarat_seleksi"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Combobox
                              label="Jenis Syarat"
                              col="4"
                              required
                              placeholder="Pilih jenis syarat"
                              options={optionsJenisSyarat}
                              isLoading={isLoadingFormOptions}
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="id_syarat_seleksi"
                        validators={{
                           // Divalidasi ulang saat jenis syarat berganti, karena syarat bisa jadi sudah terdaftar di sana.
                           onChangeListenTo: ["id_jenis_syarat_seleksi"],
                           onChange: ({ value, fieldApi }) =>
                              composeValidators(required)(String(value)) ??
                              (getUsedSyaratSeleksi(fieldApi.form.getFieldValue("id_jenis_syarat_seleksi")).has(value)
                                 ? "Syarat seleksi sudah terdaftar pada jenis syarat ini."
                                 : undefined),
                        }}
                     >
                        {(field) => (
                           <field.Combobox
                              label="Syarat Seleksi"
                              col="4"
                              required
                              placeholder="Pilih syarat seleksi"
                              options={optionsSyaratSeleksi}
                              isLoading={isLoadingOptions}
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="wajib"
                        validators={{
                           onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsWajibSyarat))(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.RadioGroup label="Wajib" col="4" required error={getFieldError(field)} options={optionsWajibSyarat} />
                        )}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </form>
      </Skeleton>
   );
}
