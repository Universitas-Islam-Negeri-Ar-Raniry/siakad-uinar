import { FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { composeValidators, required } from "@/hooks/validation-schema";
import { Skeleton } from "boneyard-js/react";
import { useCallback, useEffect } from "react";
import { emptyTarifFormulir, tarifFormulirEndpoint, type TarifFormulirFormValue, type TarifFormulirRow } from "../../../utils";
import { tarifFormulirRefetchQuery } from "./use-tarif-formulir";
import {
   TARIF_FORMULIR_FORM_ID,
   useTarifFormulirForm,
   validateNominal,
   validateTanggalAkhir,
   type TarifFormulirFormProps,
} from "./use-tarif-formulir-form";

const toFormValues = (row: TarifFormulirRow): TarifFormulirFormValue => ({
   id_jenis_program_periode_pendaftaran: row.id_jenis_program_periode_pendaftaran,
   nominal: String(row.nominal ?? ""),
   // API mengirim tanggal sebagai ISO string; DatePicker memakai `yyyy-MM-dd`.
   tanggal_akhir: row.tanggal_akhir ? String(row.tanggal_akhir).slice(0, 10) : "",
});

/** Ubah tarif formulir satu jenis program pada periode pendaftaran. */
export default function TarifFormulirFormUbah({
   idPeriodePendaftaran: id,
   idTarifFormulir,
   onSuccess,
   onPendingChange,
}: Readonly<TarifFormulirFormProps & { idTarifFormulir: string }>) {
   const { content: row, isLoading: isLoadingRow } = useGetQueryDetail<TarifFormulirRow>({
      endpoint: tarifFormulirEndpoint,
      id: idTarifFormulir,
   });

   const {
      isLoading: isLoadingOptions,
      isLoadingJenisProgram,
      optionsJenisProgram,
   } = useTarifFormulirForm(id, row?.id_jenis_program_periode_pendaftaran);

   const form = useAppForm({
      defaultValues: emptyTarifFormulir,
      onSubmit: ({ value }) => {
         onSubmit({
            id_periode_pendaftaran: id,
            id_jenis_program_periode_pendaftaran: value.id_jenis_program_periode_pendaftaran,
            nominal: Number(value.nominal),
            tanggal_akhir: value.tanggal_akhir,
         });
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id: idTarifFormulir,
      form,
      endpoint: tarifFormulirEndpoint,
      refetchQuery: tarifFormulirRefetchQuery,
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
      <Skeleton loading={isLoadingRow || isLoadingOptions} name="pengaturan_periode_pendaftaran_detail_tarif_formulir_forms">
         <form
            id={TARIF_FORMULIR_FORM_ID}
            onSubmit={(e) => {
               e.preventDefault();
               void handleSubmit();
            }}
         >
            <FieldSet>
               <div className="space-y-1">
                  <FieldLegend>Ubah Tarif Formulir</FieldLegend>
                  <FieldDescription>
                     Atur biaya formulir pendaftaran dan batas akhir pembayarannya. Kolom bertanda * wajib diisi.
                  </FieldDescription>
               </div>
               <FieldGroup className="gap-3">
                  <div className="row gap-y-3">
                     <form.AppField
                        name="id_jenis_program_periode_pendaftaran"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Combobox
                              label="Jenis Program"
                              col="4"
                              required
                              placeholder="Pilih jenis program"
                              options={optionsJenisProgram}
                              isLoading={isLoadingJenisProgram}
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                     <form.AppField name="nominal" validators={{ onChange: ({ value }) => validateNominal(value) }}>
                        {(field) => (
                           <field.InputGroup
                              label="Nominal"
                              col="4"
                              type="number"
                              required
                              placeholder="0"
                              groupAddon="Rp"
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                     <form.AppField name="tanggal_akhir" validators={{ onChange: ({ value }) => validateTanggalAkhir(value) }}>
                        {(field) => <field.DatePicker label="Tanggal Akhir" col="4" required error={getFieldError(field)} />}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </form>
      </Skeleton>
   );
}
