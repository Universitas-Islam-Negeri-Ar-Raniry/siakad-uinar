import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { useCallback } from "react";
import { defaultValues, endpoint, transformPayload, type ContentOptions } from "../utils";
import { getFieldError } from "@/hooks/get-field-error";
import { enumToLabel, useSelectOptions } from "@/lib/utils";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { Skeleton } from "boneyard-js/react";

export default function Index() {
   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "form-options",
   });

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         const payload = transformPayload(value);
         onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      form,
      endpoint,
      refetchQuery: [[endpoint]],
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   const optionsInstansi = useSelectOptions(contentOptions?.instansi ?? [], "id", "nama");
   const optionsPosisiPekerjaan = useSelectOptions(contentOptions?.posisi_pekerjaan ?? [], "id", "nama");
   const optionsIyaTidak = useSelectOptions(
      Object.keys(iya_tidak).map((item) => ({
         value: item,
         label: enumToLabel(item),
      })),
      "value",
      "label",
   );

   return (
      <Skeleton loading={isLoadingOptions} name="data_pelengkap_mitra_posisi_pekerjaan_mitra_forms">
         <CardForms title="Posisi Pekerjaan Mitra" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
            <FieldSet>
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField
                        name="id_instansi"
                        validators={{
                           onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsInstansi))(String(value)),
                        }}
                     >
                        {(field) => <field.Combobox label="Instansi" col="5" error={getFieldError(field)} options={optionsInstansi} />}
                     </form.AppField>
                     <form.AppField
                        name="id_posisi_pekerjaan"
                        validators={{
                           onChange: ({ value }) =>
                              composeValidators(required, (val) => notInList(val, optionsPosisiPekerjaan))(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Combobox label="Posisi Pekerjaan" col="5" error={getFieldError(field)} options={optionsPosisiPekerjaan} />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="aktif"
                        validators={{
                           onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsIyaTidak))(String(value)),
                        }}
                     >
                        {(field) => <field.Select label="Aktif" col="2" error={getFieldError(field)} options={optionsIyaTidak} />}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </CardForms>
      </Skeleton>
   );
}
