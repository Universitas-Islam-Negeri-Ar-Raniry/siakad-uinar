import CardForms from "@/components/card-forms";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { useInitialLoading } from "@/hooks/use-initial-loading";
import { getFieldError } from "@/hooks/get-field-error";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { useStore } from "@tanstack/react-form";
import { Skeleton } from "boneyard-js/react";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useCallback, useEffect } from "react";
import { useParams } from "react-router-dom";
import {
   buildFormOptionsParams,
   defaultValues,
   endpoint,
   transformPayload,
   usePerguruanTinggiOptions,
   type ContentOptions,
} from "../../utils";
import { mapKurikulumMbkmPtToFormValues, type KurikulumMbkmPt } from "@/lib/types/kurikulum_mbkm_pt";

export default function Index() {
   const { id } = useParams();

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<KurikulumMbkmPt>({
      endpoint,
      id,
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

   const {
      options: optionsPerguruanTinggi,
      setSearch: setSearchPerguruanTinggi,
      isLoading: isLoadingPerguruanTinggi,
   } = usePerguruanTinggiOptions(contentDetail?.all_pt);

   const idProgramStudiAsal = useStore(form.store, (state) => state.values.id_program_studi_asal);
   const idTahunKurikulumAsal = useStore(form.store, (state) => state.values.id_tahun_kurikulum_asal);
   const isKurikulumSelected = Boolean(idProgramStudiAsal && idTahunKurikulumAsal);

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "form-options",
      params: buildFormOptionsParams(idProgramStudiAsal, idTahunKurikulumAsal),
   });

   const optionsProgramStudi = useSelectOptions(
      contentOptions?.program_studi?.map((item) => ({
         ...item,
         label: joinNullable(item.tingkat_pend?.jenjang, item.nama),
      })) ?? [],
      "id",
      "label",
   );
   const optionsTahunKurikulum = useSelectOptions(
      contentOptions?.tahun_kurikulum?.map((item) => ({
         ...item,
         label: joinNullable(String(item.tahun), item.keterangan),
      })) ?? [],
      "id",
      "label",
   );
   const optionsMatakuliahKurikulum = useSelectOptions(
      contentOptions?.matakuliah_kurikulum?.map((item) => ({
         ...item,
         label: joinNullable(item.matakuliah?.kode, item.matakuliah?.nama, `${item.matakuliah?.sks ?? 0} SKS`, `Semester ${item.semester}`),
      })) ?? [],
      "id",
      "label",
   );

   useEffect(() => {
      if (isLoadingDetail || !contentDetail?.id) return;

      form.reset(
         {
            ...defaultValues,
            ...mapKurikulumMbkmPtToFormValues(contentDetail),
         },
         { keepDefaultValues: true },
      );
   }, [contentDetail, form, isLoadingDetail]);

   const isInitialLoading = useInitialLoading(isLoadingOptions || isLoadingDetail);

   return (
      <Skeleton loading={isInitialLoading} name="data_pelengkap_rekomendasi_mata_kuliah_pt_forms">
         <CardForms title="Rekomendasi Mata Kuliah Perguruan Tinggi" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
            <FieldSet>
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField
                        name="id_all_pt"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Combobox
                              label="Perguruan Tinggi"
                              col="12"
                              error={getFieldError(field)}
                              options={optionsPerguruanTinggi}
                              onSearch={setSearchPerguruanTinggi}
                              isLoading={isLoadingPerguruanTinggi}
                              placeholder="Ketik kode atau nama perguruan tinggi..."
                           />
                        )}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField
                        name="id_program_studi_asal"
                        validators={{
                           onChange: ({ value }) =>
                              composeValidators(required, (val) => notInList(val, optionsProgramStudi))(String(value)),
                        }}
                        listeners={{
                           onChange: () => form.setFieldValue("id_matakuliah_kurikulum", ""),
                        }}
                     >
                        {(field) => (
                           <field.Combobox label="Program Studi Asal" col="6" error={getFieldError(field)} options={optionsProgramStudi} />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="id_tahun_kurikulum_asal"
                        validators={{
                           onChange: ({ value }) =>
                              composeValidators(required, (val) => notInList(val, optionsTahunKurikulum))(String(value)),
                        }}
                        listeners={{
                           onChange: () => form.setFieldValue("id_matakuliah_kurikulum", ""),
                        }}
                     >
                        {(field) => (
                           <field.Combobox
                              label="Tahun Kurikulum Asal"
                              col="6"
                              error={getFieldError(field)}
                              options={optionsTahunKurikulum}
                           />
                        )}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField
                        name="id_matakuliah_kurikulum"
                        validators={{
                           onChange: ({ value }) =>
                              composeValidators(required, (val) => notInList(val, optionsMatakuliahKurikulum))(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Combobox
                              label="Mata Kuliah"
                              col="12"
                              error={getFieldError(field)}
                              options={optionsMatakuliahKurikulum}
                              disabled={!isKurikulumSelected}
                              placeholder={
                                 isKurikulumSelected ? "Pilih..." : "Pilih program studi asal dan tahun kurikulum asal terlebih dahulu"
                              }
                           />
                        )}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </CardForms>
      </Skeleton>
   );
}
