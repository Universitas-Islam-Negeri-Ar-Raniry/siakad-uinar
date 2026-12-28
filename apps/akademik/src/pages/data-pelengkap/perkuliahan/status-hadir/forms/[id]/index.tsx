import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { mapStatusHadirToFormValues, statusHadirFormDefaults, transformStatusHadir, type StatusHadir } from "@/lib/types/status_hadir";
import { enumToLabel } from "@/lib/utils";
import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";

const endpoint = "/data-pelengkap/perkuliahan/status-hadir";

export default function Index() {
   const { id } = useParams();

   const form = useAppForm({
      defaultValues: statusHadirFormDefaults,
      onSubmit: ({ value }) => {
         const payload = transformStatusHadir({ ...value });
         onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id,
      form,
      endpoint,
      refetchQuery: [[endpoint]],
   });

   const { content, isLoading } = useGetQueryDetail<StatusHadir>({
      id,
      endpoint,
   });

   useEffect(() => {
      form.reset(mapStatusHadirToFormValues(content));
   }, [content, form]);

   if (isLoading) {
      return <div>loading...</div>;
   }

   return (
      <CardForms title="Status Nilai" endpoint={endpoint} onSaveClick={form.handleSubmit} isPending={isPending}>
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="kode"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="1" label="Kode" error={getFieldError(field)} disabled={true} />}
                  </form.AppField>
                  <form.AppField
                     name="nama"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="1" label="Nama" error={getFieldError(field)} disabled={true} />}
                  </form.AppField>
                  <form.AppField
                     name="terhitung_hadir"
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
                           label="Terhitung Hadir?"
                           error={getFieldError(field)}
                           options={Object.keys(iya_tidak).map((item) => ({ value: item, label: enumToLabel(item) }))}
                        />
                     )}
                  </form.AppField>
                  <form.AppField name="berlaku_untuk_dosen">
                     {(field) => (
                        <field.Select
                           col="2"
                           label="Berlaku Untuk Dosen?"
                           error={getFieldError(field)}
                           options={Object.keys(iya_tidak).map((item) => ({ value: item, label: enumToLabel(item) }))}
                        />
                     )}
                  </form.AppField>
                  <form.AppField name="berlaku_untuk_mahasiswa">
                     {(field) => (
                        <field.Select
                           col="2"
                           label="Berlaku Untuk Mahasiswa?"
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
