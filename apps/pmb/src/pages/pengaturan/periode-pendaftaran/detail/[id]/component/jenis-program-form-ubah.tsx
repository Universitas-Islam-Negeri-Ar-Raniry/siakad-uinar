import { FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { Skeleton } from "boneyard-js/react";
import { useCallback, useEffect } from "react";
import { emptyJenisProgram, jenisProgramEndpoint, type JenisProgramFormValue, type JenisProgramRow } from "../../../utils";
import { jenisProgramRefetchQuery } from "./use-jenis-program";
import {
   JENIS_PROGRAM_FORM_ID,
   jumlahPilihanOptions,
   pilihanWajibOptions,
   requiredText,
   useJenisProgramForm,
   validatePilihanWajib,
   type JenisProgramFormProps,
} from "./use-jenis-program-form";

const toFormValues = (row: JenisProgramRow): JenisProgramFormValue => ({
   id_jenis_program: row.id_jenis_program,
   jumlah_pilihan: String(row.jumlah_pilihan ?? ""),
   jumlah_pilihan_wajib: String(row.jumlah_pilihan_wajib ?? ""),
});

/** Ubah satu jenis program pada periode pendaftaran. */
export default function JenisProgramFormUbah({
   idPeriodePendaftaran: id,
   idJenisProgramPeriode,
   onSuccess,
   onPendingChange,
}: Readonly<JenisProgramFormProps & { idJenisProgramPeriode: string }>) {
   const { content: row, isLoading: isLoadingRow } = useGetQueryDetail<JenisProgramRow>({
      endpoint: jenisProgramEndpoint,
      id: idJenisProgramPeriode,
   });

   const { isLoading: isLoadingOptions, isLoadingFormOptions, optionsJenisProgram } = useJenisProgramForm(id, row?.id_jenis_program);

   const form = useAppForm({
      defaultValues: emptyJenisProgram,
      onSubmit: ({ value }) => {
         onSubmit({
            id_periode_pendaftaran: id,
            id_jenis_program: value.id_jenis_program,
            jumlah_pilihan: Number(value.jumlah_pilihan),
            jumlah_pilihan_wajib: Number(value.jumlah_pilihan_wajib),
         });
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id: idJenisProgramPeriode,
      form,
      endpoint: jenisProgramEndpoint,
      refetchQuery: jenisProgramRefetchQuery(id),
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
      <Skeleton loading={isLoadingRow || isLoadingOptions} name="pengaturan_periode_pendaftaran_detail_jenis_program_forms">
         <form
            id={JENIS_PROGRAM_FORM_ID}
            onSubmit={(e) => {
               e.preventDefault();
               void handleSubmit();
            }}
         >
            <FieldSet>
               <div className="space-y-1">
                  <FieldLegend>Ubah Jenis Program</FieldLegend>
                  <FieldDescription>
                     Atur jenis program yang dapat dipilih pendaftar beserta jumlah pilihannya. Kolom bertanda * wajib diisi.
                  </FieldDescription>
               </div>
               <FieldGroup className="gap-3">
                  <div className="row gap-y-3">
                     <form.AppField name="id_jenis_program" validators={{ onChange: ({ value }) => requiredText(value) }}>
                        {(field) => (
                           <field.Combobox
                              label="Jenis Program"
                              col="6"
                              required
                              placeholder="Pilih jenis program"
                              options={optionsJenisProgram}
                              isLoading={isLoadingFormOptions}
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                     <form.AppField name="jumlah_pilihan" validators={{ onChange: ({ value }) => requiredText(value) }}>
                        {(field) => (
                           <field.Select
                              label="Jumlah Pilihan"
                              col="3"
                              required
                              placeholder="Pilih"
                              options={jumlahPilihanOptions}
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="jumlah_pilihan_wajib"
                        validators={{
                           onChangeListenTo: ["jumlah_pilihan"],
                           onChange: ({ value, fieldApi }) => validatePilihanWajib(value, fieldApi.form.getFieldValue("jumlah_pilihan")),
                        }}
                     >
                        {(field) => (
                           <field.Select
                              label="Pilihan Wajib"
                              col="3"
                              required
                              placeholder="Pilih"
                              options={pilihanWajibOptions}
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
