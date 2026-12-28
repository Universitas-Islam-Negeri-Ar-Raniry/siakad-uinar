import { FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { composeValidators, required } from "@/hooks/validation-schema";
import { mapPilihanJawabanKuesionerPmbToFormValues, type PilihanJawabanKuesionerPmb } from "@/lib/types/pilihan_jawaban_kuesioner_pmb";
import { Skeleton } from "boneyard-js/react";
import { useEffect } from "react";
import { jawabanDefaultValues, jawabanEndpoint } from "../../../utils";

/** Poin boleh kosong; jika diisi tidak boleh negatif. */
const minPoin = (value: string) => (value.trim() !== "" && Number(value) < 0 ? "Poin tidak boleh negatif" : undefined);

export const FormPilihanJawaban = withForm({
   defaultValues: jawabanDefaultValues,
   props: {
      detailID: "" as string,
   },
   render: function Render({ form, detailID }) {
      const { content, isLoading } = useGetQueryDetail<PilihanJawabanKuesionerPmb>({
         endpoint: jawabanEndpoint,
         id: detailID || undefined,
         // Detail selalu diambil ulang agar perubahan terakhir ikut tampil saat form edit dibuka lagi.
         options: { refetchOnMount: "always" },
      });

      const isEdit = Boolean(detailID);

      useEffect(() => {
         // `keepPreviousData` bisa menahan data baris sebelumnya; reset hanya saat data milik baris yang diedit.
         if (!isEdit || isLoading || content?.id !== detailID) return;

         form.reset({ ...jawabanDefaultValues, ...mapPilihanJawabanKuesionerPmbToFormValues(content) }, { keepDefaultValues: true });
      }, [content, detailID, form, isEdit, isLoading]);

      return (
         <Skeleton loading={isEdit && isLoading} name="referensi_pelengkap_pertanyaan_kuesioner_detail_jawaban_forms">
            <FieldSet>
               <div className="space-y-1">
                  <FieldLegend>{isEdit ? "Ubah Pilihan Jawaban" : "Tambah Pilihan Jawaban"}</FieldLegend>
                  <FieldDescription>Kolom bertanda * wajib diisi.</FieldDescription>
               </div>
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField
                        name="kode"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Input label="Kode" col="2" required autoFocus placeholder="Contoh: A" error={getFieldError(field)} />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="nama"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => <field.Input label="Pilihan Jawaban" col="7" required error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField
                        name="poin"
                        validators={{
                           onChange: ({ value }) => composeValidators(minPoin)(String(value)),
                        }}
                     >
                        {(field) => <field.Input type="number" label="Poin" col="3" error={getFieldError(field)} />}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </Skeleton>
      );
   },
});
