import { FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { formatNumber } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { useCallback, useEffect } from "react";
import {
   emptySeleksiPendaftaran,
   seleksiPendaftaranEndpoint,
   type SeleksiPendaftaranFormValue,
   type SeleksiPendaftaranRow,
} from "../../../utils";
import { seleksiPendaftaranRefetchQuery } from "./use-seleksi-pendaftaran";
import {
   requiredText,
   SELEKSI_PENDAFTARAN_FORM_ID,
   useSeleksiPendaftaranForm,
   validatePersentase,
   validateUrutan,
   type SeleksiPendaftaranFormProps,
} from "./use-seleksi-pendaftaran-form";

const toFormValues = (row: SeleksiPendaftaranRow): SeleksiPendaftaranFormValue => ({
   id_jenis_seleksi: row.id_jenis_seleksi,
   urutan: String(row.urutan ?? ""),
   persentase: String(row.persentase ?? ""),
});

/** Ubah satu tahapan seleksi pada periode pendaftaran. */
export default function SeleksiPendaftaranFormUbah({
   idPeriodePendaftaran: id,
   idSeleksiPendaftaran,
   onSuccess,
   onPendingChange,
}: Readonly<SeleksiPendaftaranFormProps & { idSeleksiPendaftaran: string }>) {
   const { content: row, isLoading: isLoadingRow } = useGetQueryDetail<SeleksiPendaftaranRow>({
      endpoint: seleksiPendaftaranEndpoint,
      id: idSeleksiPendaftaran,
   });

   const {
      isLoading: isLoadingOptions,
      isLoadingFormOptions,
      optionsJenisSeleksi,
      sisaPersentase,
      usedUrutan,
      optionsUrutan,
   } = useSeleksiPendaftaranForm(id, idSeleksiPendaftaran);

   const form = useAppForm({
      defaultValues: emptySeleksiPendaftaran,
      onSubmit: ({ value }) => {
         onSubmit({
            id_periode_pendaftaran: id,
            id_jenis_seleksi: value.id_jenis_seleksi,
            urutan: Number(value.urutan),
            persentase: Number(value.persentase),
         });
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id: idSeleksiPendaftaran,
      form,
      endpoint: seleksiPendaftaranEndpoint,
      refetchQuery: seleksiPendaftaranRefetchQuery,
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

   return (
      <Skeleton loading={isLoadingRow || isLoadingOptions} name="pengaturan_periode_pendaftaran_detail_seleksi_pendaftaran_forms">
         <form
            id={SELEKSI_PENDAFTARAN_FORM_ID}
            onSubmit={(e) => {
               e.preventDefault();
               void handleSubmit();
            }}
         >
            <FieldSet>
               <div className="space-y-1">
                  <FieldLegend>Ubah Tahapan Seleksi</FieldLegend>
                  <FieldDescription>
                     Atur jenis seleksi, urutan, dan bobotnya. Ruang dan jadwal diatur di tab Jadwal Seleksi. Kolom bertanda * wajib diisi.
                  </FieldDescription>
               </div>
               <FieldGroup className="gap-3">
                  <div className="row gap-y-3">
                     <form.AppField name="id_jenis_seleksi" validators={{ onChange: ({ value }) => requiredText(value) }}>
                        {(field) => (
                           <field.Combobox
                              label="Jenis Seleksi"
                              col="6"
                              required
                              placeholder="Pilih jenis seleksi"
                              options={optionsJenisSeleksi}
                              isLoading={isLoadingFormOptions}
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="urutan"
                        validators={{
                           onChange: ({ value }) =>
                              validateUrutan(value) ?? (usedUrutan.has(Number(value)) ? "Urutan sudah dipakai seleksi lain." : undefined),
                        }}
                     >
                        {(field) => <field.Select label="Urutan" col="3" required options={optionsUrutan} error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField
                        name="persentase"
                        validators={{
                           onChange: ({ value }) =>
                              validatePersentase(value) ??
                              (Number(value) > sisaPersentase ? `Melebihi sisa persentase (${formatNumber(sisaPersentase)}%).` : undefined),
                        }}
                     >
                        {(field) => (
                           <field.InputGroup
                              label="Persentase"
                              col="3"
                              type="number"
                              required
                              placeholder="0"
                              groupAddon="%"
                              tooltip={`Sisa persentase yang tersedia ${formatNumber(sisaPersentase)}%.`}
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
