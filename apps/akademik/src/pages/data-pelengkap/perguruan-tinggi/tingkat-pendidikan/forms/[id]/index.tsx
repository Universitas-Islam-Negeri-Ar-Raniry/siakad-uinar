import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { composeValidators, required } from "@/hooks/validation-schema";
import { mapTingkatPendToFormValues, tingkatPendFormDefaults, transformTingkatPend, type TingkatPend } from "@/lib/types/tingkat_pend";
import { useEffect } from "react";
import { useParams } from "react-router-dom";

const endpoint = "/data-pelengkap/perguruan-tinggi/tingkat-pendidikan";

export default function Index() {
   const { id } = useParams();

   const form = useAppForm({
      defaultValues: tingkatPendFormDefaults,
      onSubmit: ({ value }) => {
         const payload = transformTingkatPend({ ...value });
         onSubmit(payload);
      },
   });

   const { content, isLoading } = useGetQueryDetail<TingkatPend>({
      endpoint,
      id,
   });

   useEffect(() => {
      form.reset(mapTingkatPendToFormValues(content));
   }, [content, form]);

   const { onSubmit, isPending } = useSubmitData({
      id,
      endpoint,
      refetchQuery: [[endpoint], [`${endpoint}/${id}`]],
      form,
   });

   if (isLoading) {
      return <div>loading...</div>;
   }

   return (
      <CardForms title="Tingkat Pendidikan Universitas" endpoint={endpoint} onSaveClick={form.handleSubmit} isPending={isPending}>
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="jenjang"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="2" label="Jenjang" error={getFieldError(field)} disabled={true} />}
                  </form.AppField>
                  <form.AppField
                     name="keterangan"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="2" label="Keterangan Jenjang" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="masa_studi"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="2" label="Masa Studi (Smt)" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="max_cuti">
                     {(field) => <field.Input col="2" label="Max Cuti (Smt)" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="max_studi"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="2" label="Max Studi (Smt)" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      </CardForms>
   );
}
