import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { useParams } from "react-router-dom";
import { defaultValues, endpoint, transformPayload } from "../../utils";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useCallback, useEffect } from "react";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { mapJenisAktivitasMahasiswaToFormValues, type JenisAktivitasMahasiswa } from "@/lib/types/jenis_aktivitas_mahasiswa";
import { getFieldError } from "@/hooks/get-field-error";
import { Skeleton } from "boneyard-js/react";

export default function Index() {
   const { id } = useParams();

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<JenisAktivitasMahasiswa>({
      endpoint,
      id,
   });

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         const payload = transformPayload(value);
         onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id,
      form,
      endpoint,
      refetchQuery: [[endpoint]],
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   useEffect(() => {
      if (isLoadingDetail || !contentDetail) return;
      form.reset(
         {
            ...defaultValues,
            ...mapJenisAktivitasMahasiswaToFormValues(contentDetail),
         },
         { keepDefaultValues: true },
      );
      return () => {};
   }, [contentDetail, form, isLoadingDetail]);

   return (
      <Skeleton loading={isLoadingDetail} name="data_pelengkap_jenis_aktivitas_forms">
         <CardForms title="Jenis Aktivitas" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
            <FieldSet>
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField name="nama">
                        {(field) => <field.Input col="3" label="Nama Kegiatan" error={getFieldError(field)} disabled={true} />}
                     </form.AppField>
                     <form.AppField name="nama_en">
                        {(field) => <field.Input col="4" label="Nama Kegiatan (EN)" error={getFieldError(field)} />}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField name="deskripsi_kegiatan">
                        {(field) => <field.TextArea col="12" label="Deskripsi Kegiatan" error={getFieldError(field)} />}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </CardForms>
      </Skeleton>
   );
}
