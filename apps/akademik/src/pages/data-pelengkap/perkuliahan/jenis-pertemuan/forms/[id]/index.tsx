import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { iya_tidak } from "@/lib/types/iya_tidak";
import {
   jenisPertemuanFormDefaults,
   mapJenisPertemuanToFormValues,
   transformJenisPertemuan,
   type JenisPertemuan,
} from "@/lib/types/jenis_pertemuan";
import { jenis_pertemuan_enum } from "@/lib/types/jenis_pertemuan_enum";
import { enumToLabel } from "@/lib/utils";
import { useEffect } from "react";
import { useParams } from "react-router-dom";

const endpoint = "/data-pelengkap/perkuliahan/jenis-pertemuan";

export default function Index() {
   const { id } = useParams();

   const form = useAppForm({
      defaultValues: jenisPertemuanFormDefaults,
      onSubmit: ({ value }) => {
         const payload = transformJenisPertemuan({ ...value });
         onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id,
      form,
      endpoint,
      refetchQuery: [[endpoint]],
   });

   const { content, isLoading } = useGetQueryDetail<JenisPertemuan>({
      endpoint,
      id,
   });

   useEffect(() => {
      form.reset(mapJenisPertemuanToFormValues(content));
   }, [content, form]);

   if (isLoading) {
      return <div>loading...</div>;
   }

   return (
      <CardForms title="Jenis Pertemuan" endpoint={endpoint} onSaveClick={form.handleSubmit} isPending={isPending}>
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="nama"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="2" label="Nama Jenis Pertemuan" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="nama_singkat"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="2" label="Singkatan" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="jenis">
                     {(field) => (
                        <field.Select
                           col="2"
                           label="Jenis Pertemuan"
                           error={getFieldError(field)}
                           options={Object.keys(jenis_pertemuan_enum).map((item) => ({ value: item, label: enumToLabel(item) }))}
                        />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="masuk_persentase_presensi"
                     validators={{
                        onChange: ({ value }) =>
                           composeValidators(required, (val) =>
                              notInList(
                                 val,
                                 Object.keys(iya_tidak).map((item) => ({ value: item, label: enumToLabel(item) })),
                              ),
                           )(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select
                           col="2"
                           label="Masuk Persentase Presensi"
                           error={getFieldError(field)}
                           options={Object.keys(iya_tidak).map((item) => ({ value: item, label: enumToLabel(item) }))}
                        />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="termasuk_ujian"
                     validators={{
                        onChange: ({ value }) =>
                           composeValidators(required, (val) =>
                              notInList(
                                 val,
                                 Object.keys(iya_tidak).map((item) => ({ value: item, label: enumToLabel(item) })),
                              ),
                           )(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select
                           col="2"
                           label="Termasuk Ujian"
                           error={getFieldError(field)}
                           options={Object.keys(iya_tidak).map((item) => ({ value: item, label: enumToLabel(item) }))}
                        />
                     )}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      </CardForms>
   );
}
