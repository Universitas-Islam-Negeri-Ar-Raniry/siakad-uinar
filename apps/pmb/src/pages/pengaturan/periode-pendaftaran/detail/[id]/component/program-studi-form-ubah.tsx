import { FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { composeValidators, required } from "@/hooks/validation-schema";
import { useStore } from "@tanstack/react-form";
import { Skeleton } from "boneyard-js/react";
import { useCallback, useEffect, useMemo } from "react";
import {
   emptyProgramStudiPendaftaran,
   programStudiEndpoint,
   type ProgramStudiPendaftaranFormValue,
   type ProgramStudiPendaftaranRow,
} from "../../../utils";
import { programStudiRefetchQuery } from "./use-program-studi";
import { integerMin, PROGRAM_STUDI_FORM_ID, useProgramStudiForm, type ProgramStudiFormProps } from "./use-program-studi-form";

const toFormValues = (row: ProgramStudiPendaftaranRow): ProgramStudiPendaftaranFormValue => ({
   id_jenis_program_periode_pendaftaran: row.id_jenis_program_periode_pendaftaran,
   id_program_studi: String(row.id_program_studi),
   kuota: row.kuota == null ? "" : String(row.kuota),
   prefix_nim: String(row.prefix_nim ?? ""),
   jumlah_urut_nim: String(row.jumlah_urut_nim ?? ""),
});

/** Ubah satu program studi pada periode pendaftaran. */
export default function ProgramStudiFormUbah({
   idPeriodePendaftaran: id,
   idProgramStudi,
   onSuccess,
   onPendingChange,
}: Readonly<ProgramStudiFormProps & { idProgramStudi: string }>) {
   const { content: row, isLoading: isLoadingRow } = useGetQueryDetail<ProgramStudiPendaftaranRow>({
      endpoint: programStudiEndpoint,
      id: idProgramStudi,
   });

   const {
      isLoading: isLoadingOptions,
      isLoadingJenisProgram,
      optionsJenisProgram,
      getUsedProgramStudi,
      getOptionsProgramStudi,
      generatePrefixNim,
   } = useProgramStudiForm(id, idProgramStudi);

   const form = useAppForm({
      defaultValues: emptyProgramStudiPendaftaran,
      onSubmit: ({ value }) => {
         onSubmit({
            id_periode_pendaftaran: id,
            id_jenis_program_periode_pendaftaran: value.id_jenis_program_periode_pendaftaran,
            id_program_studi: value.id_program_studi,
            kuota: value.kuota === "" ? null : Number(value.kuota),
            prefix_nim: Number(value.prefix_nim),
            jumlah_urut_nim: Number(value.jumlah_urut_nim),
         });
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id: idProgramStudi,
      form,
      endpoint: programStudiEndpoint,
      refetchQuery: programStudiRefetchQuery,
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

   const idJenisProgramTerpilih = useStore(form.store, (state) => state.values.id_jenis_program_periode_pendaftaran);
   const optionsProgramStudi = useMemo(
      () => getOptionsProgramStudi(idJenisProgramTerpilih, row?.id_program_studi),
      [getOptionsProgramStudi, idJenisProgramTerpilih, row?.id_program_studi],
   );

   return (
      <Skeleton loading={isLoadingRow || isLoadingOptions} name="pengaturan_periode_pendaftaran_detail_program_studi_forms">
         <form
            id={PROGRAM_STUDI_FORM_ID}
            onSubmit={(e) => {
               e.preventDefault();
               void handleSubmit();
            }}
         >
            <FieldSet>
               <div className="space-y-1">
                  <FieldLegend>Ubah Program Studi</FieldLegend>
                  <FieldDescription>
                     Atur program studi yang dibuka untuk jenis program beserta kuota dan format NIM-nya. Kolom bertanda * wajib diisi.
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
                              col="6"
                              required
                              placeholder="Pilih jenis program"
                              options={optionsJenisProgram}
                              isLoading={isLoadingJenisProgram}
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="id_program_studi"
                        listeners={{
                           // Ganti prodi → prefix NIM dibuat ulang; tetap bisa diubah manual.
                           onChange: ({ value }) => {
                              const prefix = generatePrefixNim(value);
                              if (prefix) form.setFieldValue("prefix_nim", prefix);
                           },
                        }}
                        validators={{
                           // Divalidasi ulang saat jenis program berganti, karena prodi bisa jadi sudah terdaftar di sana.
                           onChangeListenTo: ["id_jenis_program_periode_pendaftaran"],
                           onChange: ({ value, fieldApi }) =>
                              composeValidators(required)(String(value)) ??
                              (getUsedProgramStudi(fieldApi.form.getFieldValue("id_jenis_program_periode_pendaftaran")).has(String(value))
                                 ? "Program studi sudah terdaftar pada jenis program ini."
                                 : undefined),
                        }}
                     >
                        {(field) => (
                           <field.Combobox
                              label="Program Studi"
                              col="6"
                              required
                              placeholder="Pilih program studi"
                              options={optionsProgramStudi}
                              isLoading={isLoadingOptions}
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="prefix_nim"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)) ?? integerMin(0)(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Input label="Prefix NIM" col="4" type="number" required placeholder="0" error={getFieldError(field)} />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="jumlah_urut_nim"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)) ?? integerMin(1)(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Input
                              label="Jumlah Urut NIM"
                              col="4"
                              type="number"
                              required
                              placeholder="0"
                              tooltip="Jumlah digit nomor urut di belakang prefix NIM."
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="kuota"
                        validators={{
                           onChange: ({ value }) => integerMin(0)(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Input
                              label="Kuota"
                              col="4"
                              type="number"
                              placeholder="Tanpa batas"
                              tooltip="Kosongkan bila kuota tidak dibatasi."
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
