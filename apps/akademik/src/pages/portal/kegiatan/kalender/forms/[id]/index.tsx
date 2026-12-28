import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { endpoint, type ContentOptions } from "../../utils";
import { useCallback, useEffect } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import {
   kalenderAkademikFormDefaults,
   mapKalenderAkademikToFormValues,
   transformKalenderAkademik,
   type KalenderAkademik,
} from "@/lib/types/kalender_akademik";
import { getFieldError } from "@/hooks/get-field-error";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSelectOptions } from "@/lib/utils";
import { useParams } from "react-router-dom";

export default function Index() {
   const { id } = useParams();

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "options-forms",
   });

   const optionsKegiatanAkademik = useSelectOptions(contentOptions?.kegiatan_akademik, "id", "nama");
   const optionsLiburAkademik = useSelectOptions(contentOptions?.libur_akademik, "id", "nama");
   const optionsPeriode = useSelectOptions(contentOptions?.periode, "id_periode", "nama");

   const form = useAppForm({
      defaultValues: kalenderAkademikFormDefaults,
      onSubmit: ({ value }) => onSubmit(transformKalenderAkademik({ ...value })),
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

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<KalenderAkademik>({
      endpoint,
      id,
   });

   useEffect(() => {
      if (!isLoadingDetail && contentDetail) {
         form.reset(mapKalenderAkademikToFormValues(contentDetail), { keepDefaultValues: true });
      }

      return () => {};
   }, [contentDetail, form, isLoadingDetail]);

   if (isLoadingOptions || isLoadingDetail) {
      return <div>loading...</div>;
   }

   return (
      <CardForms title="Kalender Akademik" endpoint={endpoint} isPending={isPending} onSaveClick={handleSubmit}>
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField name="tanggal_mulai">
                     {(field) => <field.DatePicker col="2" label="Tanggal Mulai" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="tanggal_selesai">
                     {(field) => <field.DatePicker col="2" label="Tanggal Selesai" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="id_kegiatan_akademik">
                     {(field) => (
                        <field.Combobox col="3" label="Kegiatan Akademik" error={getFieldError(field)} options={optionsKegiatanAkademik} />
                     )}
                  </form.AppField>
                  <form.AppField name="id_periode">
                     {(field) => <field.Combobox col="2" label="Periode" error={getFieldError(field)} options={optionsPeriode} />}
                  </form.AppField>
                  <form.AppField name="id_libur_akademik">
                     {(field) => (
                        <field.Combobox col="3" label="Libur Akademik" error={getFieldError(field)} options={optionsLiburAkademik} />
                     )}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="keterangan">
                     {(field) => <field.Input label="Keterangan" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      </CardForms>
   );
}
