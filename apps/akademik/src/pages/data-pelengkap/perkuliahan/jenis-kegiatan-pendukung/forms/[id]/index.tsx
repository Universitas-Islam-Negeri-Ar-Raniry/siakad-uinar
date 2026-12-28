import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { composeValidators, required } from "@/hooks/validation-schema";
import {
   jenisKegiatanPendukungFormDefaults,
   mapJenisKegiatanPendukungToFormValues,
   transformJenisKegiatanPendukung,
   type JenisKegiatanPendukung,
} from "@/lib/types/jenis_kegiatan_pendukung";
import { useEffect } from "react";
import { useParams } from "react-router-dom";

const endpoint = "/data-pelengkap/perkuliahan/jenis-kegiatan-pendukung";

export default function Index() {
   const { id } = useParams();

   const form = useAppForm({
      defaultValues: jenisKegiatanPendukungFormDefaults,
      onSubmit: ({ value }) => {
         const payload = transformJenisKegiatanPendukung({ ...value });
         onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id,
      form,
      endpoint,
      refetchQuery: [[endpoint]],
   });

   const { content, isLoading } = useGetQueryDetail<JenisKegiatanPendukung>({
      endpoint,
      id,
   });

   useEffect(() => {
      form.reset(mapJenisKegiatanPendukungToFormValues(content));
   }, [content, form]);

   if (isLoading) {
      return <div>loading...</div>;
   }

   return (
      <CardForms title="Jenis Kegiatan Pendukung" endpoint={endpoint} onSaveClick={form.handleSubmit} isPending={isPending}>
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="kode"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="2" label="Kode Jenis Kegiatan" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="nama"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="10" label="Nama Jenis Kegiatan" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      </CardForms>
   );
}
