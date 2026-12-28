import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import {
   kalenderAkademikFormDefaults,
   mapKalenderAkademikToFormValues,
   transformKalenderAkademik,
   type KalenderAkademik,
} from "@/lib/types/kalender_akademik";
import type { KegiatanAkademik } from "@/lib/types/kegiatan_akademik";
import type { LiburAkademik } from "@/lib/types/libur_akademik";
import type { Periode } from "@/lib/types/periode";
import { useSelectOptions } from "@/lib/utils";
import { useEffect } from "react";
import { useParams } from "react-router-dom";

const endpoint = "/data-pelengkap/perguruan-tinggi/kalender-akademik";

export default function Index() {
   const { id } = useParams();

   const form = useAppForm({
      defaultValues: kalenderAkademikFormDefaults,
      onSubmit: ({ value }) => {
         const payload = transformKalenderAkademik({ ...value });
         onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id,
      form,
      endpoint,
      refetchQuery: [[endpoint]],
   });

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<{
      kegiatan_akademik: KegiatanAkademik[];
      libur_akademik: LiburAkademik[];
      periode: Periode[];
   }>({
      endpoint,
      id: "options",
   });

   const optionsJenisKegiatan = useSelectOptions(contentOptions.kegiatan_akademik, "id", "nama");
   const optionsLiburAkademik = useSelectOptions(contentOptions.libur_akademik, "id", "nama");
   const optionsPeriode = useSelectOptions(contentOptions.periode, "id_periode", "nama");

   const { content, isLoading } = useGetQueryDetail<KalenderAkademik>({
      endpoint,
      id,
   });

   useEffect(() => {
      form.reset(mapKalenderAkademikToFormValues(content));
   }, [content, form]);

   if (isLoadingOptions || isLoading) {
      return <div>loading...</div>;
   }

   return (
      <CardForms title="Kalender Akademik" endpoint={endpoint} onSaveClick={form.handleSubmit} isPending={isPending}>
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="id_periode"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsPeriode))(String(value)),
                     }}
                  >
                     {(field) => <field.Select col="3" label="Periode Akademik" options={optionsPeriode} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="tanggal_mulai"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.DatePicker col="2" label="Tanggal Mulai" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="tanggal_selesai"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.DatePicker col="2" label="Tanggal Selesai" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="id_kegiatan_akademik"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsJenisKegiatan))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select col="2" label="Jenis Kegiatan" error={getFieldError(field)} options={optionsJenisKegiatan} />
                     )}
                  </form.AppField>
                  <form.AppField name="keterangan">{(field) => <field.Input col="4" label="Keterangan" />}</form.AppField>
                  <form.AppField
                     name="id_libur_akademik"
                     validators={{
                        onChange: ({ value }) => composeValidators((val) => notInList(val, optionsJenisKegiatan))(String(value)),
                     }}
                  >
                     {(field) => <field.Select col="2" label="Libur" error={getFieldError(field)} options={optionsLiburAkademik} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      </CardForms>
   );
}
