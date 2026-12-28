import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { transformBidangIlmu } from "@/lib/types/bidang_ilmu";
import type { KelompokUnsurNilai } from "@/lib/types/kelompok_unsur_nilai";
import type { MetodeEvaluasi } from "@/lib/types/metode_evaluasi";
import { mapUnsurNilaiToFormValues, unsurNilaiFormDefaults, type UnsurNilai } from "@/lib/types/unsur_nilai";
import { useSelectOptions } from "@/lib/utils";
import { useEffect } from "react";
import { useParams } from "react-router-dom";

const endpoint = "/data-pelengkap/perkuliahan/unsur-nilai";

export default function Index() {
   const { id } = useParams();

   const form = useAppForm({
      defaultValues: unsurNilaiFormDefaults,
      onSubmit: ({ value }) => {
         const payload = transformBidangIlmu({ ...value });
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
      metode_evaluasi: MetodeEvaluasi[];
      kelompok_unsur_nilai: KelompokUnsurNilai[];
   }>({
      endpoint,
      id: "options",
   });

   const optionsMetodeEvaluasi = useSelectOptions(contentOptions.metode_evaluasi, "id", "nama");
   const optionsKelompokUnsur = useSelectOptions(contentOptions.kelompok_unsur_nilai, "id", "nama");

   const { content, isLoading } = useGetQueryDetail<UnsurNilai>({
      endpoint,
      id,
   });

   useEffect(() => {
      form.reset(mapUnsurNilaiToFormValues(content));
   }, [content, form]);

   if (isLoadingOptions || isLoading) {
      return <div>loading...</div>;
   }

   return (
      <CardForms title="Bidang Ilmu" endpoint={endpoint} onSaveClick={form.handleSubmit} isPending={isPending}>
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="kode"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="2" label="Kode" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="nama"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="3" label="Nama Unsur" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="nama_singkat"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="2" label="Singkatan" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="id_kelompok_unsur_nilai"
                     validators={{
                        onChange: ({ value }) => composeValidators((val) => notInList(val, optionsKelompokUnsur))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select col="2" label="Kelompok Unsur" error={getFieldError(field)} options={optionsKelompokUnsur} />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="id_metode_evaluasi"
                     validators={{
                        onChange: ({ value }) => composeValidators((val) => notInList(val, optionsMetodeEvaluasi))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select col="3" label="Metode Evaluasi" error={getFieldError(field)} options={optionsMetodeEvaluasi} />
                     )}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      </CardForms>
   );
}
