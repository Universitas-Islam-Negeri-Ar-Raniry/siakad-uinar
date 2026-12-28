import { Badge } from "@/components/ui/badge";
import { FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { composeValidators, required } from "@/hooks/validation-schema";
import { Skeleton } from "boneyard-js/react";
import { useCallback, useEffect, useRef } from "react";
import { pilihanProgramStudiEndpoint, type PendaftarDetail } from "../../../utils";
import {
   PILIHAN_PROGRAM_STUDI_FORM_ID,
   pilihanProgramStudiRefetchQuery,
   usePilihanProgramStudi,
   usePilihanProgramStudiForm,
   type PilihanProgramStudiFormValues,
   type PilihanProgramStudiRow,
} from "./use-pilihan-program-studi";

export type PilihanProgramStudiFormProps = {
   content?: PendaftarDetail;
   /** Id pilihan yang diubah; kosong berarti tambah data. */
   idPilihan: string;
   /** Dipanggil setelah simpan berhasil, untuk menutup form. */
   onSuccess: () => void;
   onPendingChange: (isPending: boolean) => void;
};

const defaultValues: PilihanProgramStudiFormValues = {
   id_program_studi: "",
};

/** Tambah atau ubah satu pilihan program studi pendaftar. */
export default function PilihanProgramStudiForm({
   content,
   idPilihan,
   onSuccess,
   onPendingChange,
}: Readonly<PilihanProgramStudiFormProps>) {
   const isUpdate = idPilihan !== "";

   const { content: row, isLoading: isLoadingRow } = useGetQueryDetail<PilihanProgramStudiRow>({
      endpoint: pilihanProgramStudiEndpoint,
      id: isUpdate ? idPilihan : undefined,
   });

   const {
      isLoading: isLoadingOptions,
      options,
      pilihanKeBerikutnya,
   } = usePilihanProgramStudiForm(content, isUpdate ? idPilihan : undefined);

   // Query sama dengan tabel tab (dari cache); id-nya dipakai untuk memuat ulang detail tiap pilihan setelah simpan.
   const { results: pilihan } = usePilihanProgramStudi(content?.id ?? "");

   // Nomor pilihan diberikan server: tambah = nomor terakhir + 1; ubah tidak mengganti nomor.
   const pilihanKe = isUpdate ? Number(row?.pilihan_ke) || undefined : pilihanKeBerikutnya;

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         const payload = { id_program_studi: value.id_program_studi };

         onSubmit(isUpdate ? payload : { ...payload, id_pendaftar: content?.id ?? "" });
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id: isUpdate ? idPilihan : undefined,
      form,
      endpoint: pilihanProgramStudiEndpoint,
      refetchQuery: pilihanProgramStudiRefetchQuery(pilihan.map((item) => item.id)),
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

   // Ubah: isi form dari data tersimpan, sekali saja agar pilihan pengguna tidak tertimpa refetch.
   const isFilled = useRef(false);
   useEffect(() => {
      if (isFilled.current || !isUpdate || isLoadingRow || !row?.id) return;

      form.reset({ id_program_studi: String(row.id_program_studi) }, { keepDefaultValues: true });
      isFilled.current = true;
   }, [form, isUpdate, isLoadingRow, row]);

   return (
      <Skeleton loading={isLoadingOptions || (isUpdate && isLoadingRow)} name="pendaftar_detail_pilihan_program_studi_forms">
         <form
            id={PILIHAN_PROGRAM_STUDI_FORM_ID}
            onSubmit={(e) => {
               e.preventDefault();
               void handleSubmit();
            }}
         >
            <FieldSet>
               <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                     <FieldLegend>{isUpdate ? "Ubah" : "Tambah"} Pilihan Program Studi</FieldLegend>
                     {pilihanKe && (
                        <Badge variant="secondary" className="tabular-nums">
                           Pilihan ke-{pilihanKe}
                        </Badge>
                     )}
                  </div>
                  <FieldDescription>
                     Nomor pilihan diberikan otomatis sesuai urutan tambah. Hanya program studi yang dibuka pada periode dan jenis program
                     pendaftar yang bisa dipilih.
                  </FieldDescription>
               </div>
               <FieldGroup className="gap-3">
                  <div className="row gap-y-3">
                     <form.AppField
                        name="id_program_studi"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(value),
                        }}
                     >
                        {(field) => (
                           <field.Combobox
                              label="Program Studi"
                              required
                              placeholder="Pilih program studi"
                              options={options}
                              isLoading={isLoadingOptions}
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                  </div>
                  {!isLoadingOptions && options.length === 0 && (
                     <p className="text-sm text-muted-foreground">
                        Tidak ada program studi yang bisa dipilih. Periksa program studi yang dibuka pada periode pendaftaran ini.
                     </p>
                  )}
               </FieldGroup>
            </FieldSet>
         </form>
      </Skeleton>
   );
}
