import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import {
   konsentrasiProgramStudiFormDefaults,
   mapKonsentrasiProgramStudiToFormValues,
   transformKonsentrasiProgramStudi,
   type KonsentrasiProgramStudi,
} from "@/lib/types/konsentrasi_program_studi";
import type { ProgramStudi } from "@/lib/types/program_studi";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import { useEffect } from "react";
import { useParams } from "react-router-dom";

const endpoint = "/data-pelengkap/perguruan-tinggi/konsentrasi";

export default function Index() {
   const { id } = useParams();

   const { content, isLoading: isLoadingEdit } = useGetQueryDetail<KonsentrasiProgramStudi>({
      endpoint,
      id,
   });

   const form = useAppForm({
      defaultValues: konsentrasiProgramStudiFormDefaults,
      onSubmit: ({ value }) => {
         const payload = transformKonsentrasiProgramStudi({ ...value });
         onSubmit(payload);
      },
   });

   useEffect(() => {
      form.reset(mapKonsentrasiProgramStudiToFormValues(content));
   }, [content, form]);

   const { onSubmit, isPending } = useSubmitData({
      id,
      form,
      endpoint,
      refetchQuery: [[endpoint]],
   });

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<{ program_studi: ProgramStudi[] }>({
      endpoint,
      id: "options",
   });
   const optionsProdi = useSelectOptions(
      contentOptions?.program_studi?.map((item) => ({ value: item.id, label: joinNullable(item.tingkat_pend.jenjang, item.nama) })),
      "value",
      "label",
   );

   if (isLoadingOptions || isLoadingEdit) {
      return <div>loading...</div>;
   }

   return (
      <CardForms title="Konsentrasi Program Studi" endpoint={endpoint} onSaveClick={form.handleSubmit} isPending={isPending}>
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="id_program_studi"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsProdi))(String(value)),
                     }}
                  >
                     {(field) => <field.Select col="3" label="Program Studi" options={optionsProdi} error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="kode"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="2" label="Kode Konsentrasi" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="nama"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="6" label="Nama Konsentrasi" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="nama_en">
                     {(field) => <field.Input col="6" label="Nama Konsentrasi (EN)" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      </CardForms>
   );
}
