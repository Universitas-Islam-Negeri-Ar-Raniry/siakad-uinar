import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import type { JenisEvaluasi } from "@/lib/types/jenis_evaluasi";
import {
   mapMetodeEvaluasiToFormValues,
   metodeEvaluasiFormDefaults,
   transformMetodeEvaluasi,
   type MetodeEvaluasi,
} from "@/lib/types/metode_evaluasi";
import { useSelectOptions } from "@/lib/utils";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { useEffect } from "react";
import { useParams } from "react-router-dom";

const endpoint = "/data-pelengkap/perkuliahan/metode-evaluasi";

export default function Index() {
   const { id } = useParams();

   const form = useAppForm({
      defaultValues: metodeEvaluasiFormDefaults,
      onSubmit: ({ value }) => {
         const payload = transformMetodeEvaluasi({ ...value });
         onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      form,
      endpoint,
      refetchQuery: [[endpoint]],
   });

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<{
      jenis_evaluasi: JenisEvaluasi[];
   }>({
      endpoint,
      id: "options",
   });

   const optionsJenisEvaluasi = useSelectOptions(contentOptions?.jenis_evaluasi, "id", "nama");

   const { content, isLoading } = useGetQueryDetail<MetodeEvaluasi>({
      endpoint,
      id,
   });

   useEffect(() => {
      form.reset(mapMetodeEvaluasiToFormValues(content));
   }, [content, form]);

   if (isLoadingOptions || isLoading) {
      return <div>loading...</div>;
   }

   return (
      <CardForms title="Metode Evaluasi" endpoint={endpoint} onSaveClick={form.handleSubmit} isPending={isPending}>
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="nama"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="9" label="Nama Metode Evaluasi" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="id_jenis_evaluasi"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsJenisEvaluasi))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select col="3" label="Jenis Evaluasi" error={getFieldError(field)} options={optionsJenisEvaluasi} />
                     )}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      </CardForms>
   );
}
