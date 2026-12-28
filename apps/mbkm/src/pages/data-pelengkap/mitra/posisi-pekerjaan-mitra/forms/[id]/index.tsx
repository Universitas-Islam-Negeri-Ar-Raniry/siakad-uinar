import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { useCallback, useEffect } from "react";
import { defaultValues, endpoint, transformPayload, type ContentOptions } from "../../utils";
import { getFieldError } from "@/hooks/get-field-error";
import { enumToLabel, useSelectOptions } from "@/lib/utils";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { Skeleton } from "boneyard-js/react";
import { useParams } from "react-router-dom";
import { mapPosisiPekerjaanMitraToFormValues, type PosisiPekerjaanMitra } from "@/lib/types/posisi_pekerjaan_mitra";

export default function Index() {
   const { id } = useParams();

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<PosisiPekerjaanMitra>({
      endpoint,
      id,
   });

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
      id,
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

   useEffect(() => {
      if (isLoadingDetail || isLoadingOptions || !contentDetail) return;
      form.reset(
         {
            ...defaultValues,
            ...mapPosisiPekerjaanMitraToFormValues(contentDetail),
         },
         { keepDefaultValues: true },
      );

      return () => {};
   }, [contentDetail, form, isLoadingDetail, isLoadingOptions]);

   return (
      <Skeleton loading={isLoadingOptions || isLoadingDetail} name="data_pelengkap_mitra_posisi_pekerjaan_mitra_forms">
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
