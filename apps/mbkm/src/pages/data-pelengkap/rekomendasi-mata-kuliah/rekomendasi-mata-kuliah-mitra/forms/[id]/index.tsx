import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { getFieldError } from "@/hooks/get-field-error";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { useStore } from "@tanstack/react-form";
import { Skeleton } from "boneyard-js/react";
import { useCallback, useEffect } from "react";
import { useParams } from "react-router-dom";
import { buildFormOptionsParams, defaultValues, endpoint, transformPayload, type ContentOptions } from "../../utils";
import { mapKurikulumMitraToFormValues, type KurikulumMitra } from "@/lib/types/kurikulum_mitra";

export default function Index() {
   const { id } = useParams();

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<KurikulumMitra>({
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

   const idInstansi = useStore(form.store, (state) => state.values.id_instansi);
   const idProgramStudi = useStore(form.store, (state) => state.values.id_program_studi);
   const idTahunKurikulum = useStore(form.store, (state) => state.values.id_tahun_kurikulum);
   const isKurikulumSelected = Boolean(idProgramStudi && idTahunKurikulum);

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "form-options",
      params: buildFormOptionsParams(idInstansi, idProgramStudi, idTahunKurikulum),
   });

   const optionsInstansi = useSelectOptions(contentOptions?.instansi ?? [], "id", "nama");
   const optionsProgramStudi = useSelectOptions(
      contentOptions?.program_studi?.map((item) => ({
         ...item,
         label: joinNullable(item.tingkat_pend?.jenjang, item.nama),
      })) ?? [],
      "id",
      "label",
   );
   const optionsPosisiPekerjaanMitra = useSelectOptions(contentOptions?.posisi_pekerjaan_mitra ?? [], "id", "posisi_pekerjaan.nama");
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
            ...mapKurikulumMitraToFormValues(contentDetail),
         },
         { keepDefaultValues: true },
      );
   }, [contentDetail, form, isLoadingDetail]);

   return (
      <Skeleton loading={isLoadingOptions || isLoadingDetail} name="data_pelengkap_rekomendasi_mata_kuliah_mitra_forms">
         <CardForms title="Rekomendasi Mata Kuliah Mitra" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
            <FieldSet>
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField
                        name="id_instansi"
                        validators={{
                           onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsInstansi))(String(value)),
                        }}
                        listeners={{
                           onChange: () => form.setFieldValue("id_posisi_pekerjaan_mitra", ""),
                        }}
                     >
                        {(field) => <field.Combobox label="Mitra" col="6" error={getFieldError(field)} options={optionsInstansi} />}
                     </form.AppField>
                     <form.AppField name="id_posisi_pekerjaan_mitra">
                        {(field) => (
                           <field.Combobox
                              label="Posisi Pekerjaan Mitra"
                              col="6"
                              error={getFieldError(field)}
                              options={optionsPosisiPekerjaanMitra}
                              disabled={!idInstansi}
                              placeholder={idInstansi ? "Pilih..." : "Pilih mitra terlebih dahulu"}
                           />
                        )}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField
                        name="id_program_studi"
                        validators={{
                           onChange: ({ value }) =>
                              composeValidators(required, (val) => notInList(val, optionsProgramStudi))(String(value)),
                        }}
                        listeners={{
                           onChange: () => form.setFieldValue("id_matakuliah_kurikulum", ""),
                        }}
                     >
                        {(field) => (
                           <field.Combobox label="Program Studi" col="6" error={getFieldError(field)} options={optionsProgramStudi} />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="id_tahun_kurikulum"
                        validators={{
                           onChange: ({ value }) =>
                              composeValidators(required, (val) => notInList(val, optionsTahunKurikulum))(String(value)),
                        }}
                        listeners={{
                           onChange: () => form.setFieldValue("id_matakuliah_kurikulum", ""),
                        }}
                     >
                        {(field) => (
                           <field.Combobox label="Tahun Kurikulum" col="6" error={getFieldError(field)} options={optionsTahunKurikulum} />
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
                              placeholder={isKurikulumSelected ? "Pilih..." : "Pilih program studi dan tahun kurikulum terlebih dahulu"}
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
