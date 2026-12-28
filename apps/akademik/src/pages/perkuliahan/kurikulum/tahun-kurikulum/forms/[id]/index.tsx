import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import {
   mapTahunKurikulumToFormValues,
   tahunKurikulumFormDefaults,
   transformTahunKurikulum,
   type TahunKurikulum,
} from "@/lib/types/tahun_kurikulum";
import type { Periode } from "@/lib/types/periode";
import { useSelectOptions } from "@/lib/utils";
import { useParams } from "react-router-dom";
import { useEffect } from "react";
import { Skeleton } from "boneyard-js/react";

const endpoint = "/perkuliahan/kurikulum/tahun-kurikulum";

export default function Index() {
   const { id } = useParams();

   const form = useAppForm({
      defaultValues: tahunKurikulumFormDefaults,
      onSubmit: ({ value }) => {
         const payload = transformTahunKurikulum({ ...value });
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
      periode: Periode[];
   }>({
      endpoint,
      id: "options",
   });

   const optionsPeriode = useSelectOptions(contentOptions.periode, "id_periode", "nama");

   const { content: contentDetail, isLoading } = useGetQueryDetail<TahunKurikulum>({
      endpoint,
      id,
   });

   useEffect(() => {
      if (isLoading || !contentDetail) return;
      form.reset(mapTahunKurikulumToFormValues(contentDetail), { keepDefaultValues: true });

      return () => {};
   }, [contentDetail, form, isLoading]);

   return (
      <Skeleton loading={isLoadingOptions || isLoading} name="perkuliahan_kurikulum_tahun_kurikulum_forms">
         <CardForms title="Tahun Kurikulum" endpoint={endpoint} onSaveClick={form.handleSubmit} isPending={isPending}>
            <FieldSet>
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField
                        name="tahun"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => <field.Input col="2" label="Tahun Kurikulum" error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField
                        name="tanggal_awal"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => <field.DatePicker col="2" label="Tanggal Awal" error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField
                        name="tanggal_akhir"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => <field.DatePicker col="2" label="Tanggal Akhir" error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField
                        name="id_periode"
                        validators={{
                           onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsPeriode))(String(value)),
                        }}
                     >
                        {(field) => <field.Select col="2" label="Mulai Berlaku" error={getFieldError(field)} options={optionsPeriode} />}
                     </form.AppField>
                     <form.AppField
                        name="keterangan"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => <field.Input col="4" label="Keterangan" error={getFieldError(field)} />}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </CardForms>
      </Skeleton>
   );
}
