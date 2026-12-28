import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { composeValidators, required } from "@/hooks/validation-schema";
import {
   kegiatanAkademikFormDefaults,
   mapKegiatanAkademikToFormValues,
   transformKegiatanAkademik,
   type KegiatanAkademik,
} from "@/lib/types/kegiatan_akademik";
import { useEffect } from "react";
import { useParams } from "react-router-dom";

const endpoint = "/data-pelengkap/perguruan-tinggi/kegiatan-akademik";

export default function Index() {
   const { id } = useParams();

   const form = useAppForm({
      defaultValues: kegiatanAkademikFormDefaults,
      onSubmit: ({ value }) => {
         const payload = transformKegiatanAkademik({ ...value });
         onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id,
      form,
      endpoint,
      refetchQuery: [[endpoint], [`${endpoint}/${id}`]],
   });

   const { content, isLoading } = useGetQueryDetail<KegiatanAkademik>({
      endpoint,
      id,
   });

   useEffect(() => {
      form.reset(mapKegiatanAkademikToFormValues(content));
   }, [content, form]);

   if (isLoading) {
      return <div>loading...</div>;
   }

   return (
      <CardForms title="Kegiatan Akademik" endpoint={endpoint} onSaveClick={form.handleSubmit} isPending={isPending}>
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="kode"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="2" label="Kode Kegiatan" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="nama"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="10" label="Nama Kegiatan" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      </CardForms>
   );
}
