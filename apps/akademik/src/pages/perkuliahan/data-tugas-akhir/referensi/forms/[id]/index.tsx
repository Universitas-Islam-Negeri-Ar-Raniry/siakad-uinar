import CardForms from "@/components/card-forms";
import { endpoint } from "../../utils";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { useCallback, useEffect } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import {
   mapReferensiTugasAkhirToFormValues,
   referensiTugasAkhirFormDefaults,
   transformReferensiTugasAkhir,
   type ReferensiTugasAkhir,
} from "@/lib/types/referensi_tugas_akhir";
import { getFieldError } from "@/hooks/get-field-error";
import { enumToLabel, useSelectOptions } from "@/lib/utils";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { useParams } from "react-router-dom";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { Skeleton } from "boneyard-js/react";

export default function Index() {
   const { id } = useParams();

   const form = useAppForm({
      defaultValues: referensiTugasAkhirFormDefaults,
      onSubmit: ({ value }) => {
         onSubmit(transformReferensiTugasAkhir({ ...value }));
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

   const optionsAktif = useSelectOptions(
      Object.keys(iya_tidak).map((key) => ({
         value: key,
         label: enumToLabel(key),
      })),
      "value",
      "label",
   );

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<ReferensiTugasAkhir>({
      endpoint,
      id,
   });

   useEffect(() => {
      if (!isLoadingDetail && contentDetail) {
         form.reset(mapReferensiTugasAkhirToFormValues(contentDetail), { keepDefaultValues: true });
      }
      return () => {};
   }, [contentDetail, form, isLoadingDetail]);

   return (
      <Skeleton loading={isLoadingDetail} name="perkuliahan_data_tugas_akhir_referensi_forms">
         <CardForms title="Referensi Tugas Akhir" endpoint={endpoint} isPending={isPending} onSaveClick={handleSubmit}>
            <FieldSet>
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField name="nama">
                        {(field) => <field.Input col="10" label="Nama Syarat" error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField name="aktif">
                        {(field) => <field.Select col="2" label="Aktif" error={getFieldError(field)} options={optionsAktif} />}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </CardForms>
      </Skeleton>
   );
}
