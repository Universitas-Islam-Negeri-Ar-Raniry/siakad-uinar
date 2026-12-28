import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import type { JalurMasuk } from "@/lib/types/jalur_masuk";
import {
   jalurPendaftaranFormDefaults,
   mapJalurPendaftaranToFormValues,
   transformJalurPendaftaran,
   type JalurPendaftaran,
} from "@/lib/types/jalur_pendaftaran";
import type { JenisPendaftaran } from "@/lib/types/jenis_pendaftaran";
import { useSelectOptions } from "@/lib/utils";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { useEffect } from "react";
import { useParams } from "react-router-dom";

const endpoint = "/data-pelengkap/mahasiswa/jalur-pendaftaran";

export default function Index() {
   const { id } = useParams();

   const form = useAppForm({
      defaultValues: jalurPendaftaranFormDefaults,
      onSubmit: ({ value }) => {
         const payload = transformJalurPendaftaran({ ...value });
         onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id,
      form,
      endpoint,
      refetchQuery: [[endpoint], [`${endpoint}/${id}`]],
   });

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<{
      jalur_masuk: JalurMasuk[];
      jenis_pendaftaran: JenisPendaftaran[];
   }>({
      endpoint,
      id: "options",
   });

   const optionsJalurMasuk = useSelectOptions(contentOptions.jalur_masuk, "id", "nama");
   const optionsJenisPendaftaran = useSelectOptions(contentOptions.jenis_pendaftaran, "id", "nama");

   const { content, isLoading } = useGetQueryDetail<JalurPendaftaran>({
      endpoint,
      id,
   });

   useEffect(() => {
      form.reset(mapJalurPendaftaranToFormValues(content));
   }, [content, form]);

   if (isLoadingOptions || isLoading) {
      return <div>loading...</div>;
   }

   return (
      <CardForms title="Jalur Pendaftaran" endpoint={endpoint} onSaveClick={form.handleSubmit} isPending={isPending}>
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="nama"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="3" label="Nama Jalur Pendaftaran" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="id_jalur_masuk"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsJalurMasuk))(String(value)),
                     }}
                  >
                     {(field) => <field.Select col="3" label="Jalur Masuk" error={getFieldError(field)} options={optionsJalurMasuk} />}
                  </form.AppField>
                  <form.AppField
                     name="id_jenis_pendaftaran"
                     validators={{
                        onChange: ({ value }) =>
                           composeValidators(required, (val) => notInList(val, optionsJenisPendaftaran))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select col="2" label="Jenis Pendaftaran" error={getFieldError(field)} options={optionsJenisPendaftaran} />
                     )}
                  </form.AppField>
                  <form.AppField name="keterangan">
                     {(field) => <field.Input col="4" label="Keterangan" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      </CardForms>
   );
}
