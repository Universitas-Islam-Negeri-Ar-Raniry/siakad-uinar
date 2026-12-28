import CardForms from "@/components/card-forms";
import { DataTable } from "@/components/data-table";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldContent, FieldError, FieldGroup, FieldLabel, FieldSet } from "@/components/ui/field";
import { defineColumns } from "@/lib/define-columns";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { getFieldError } from "@/hooks/get-field-error";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { useStore } from "@tanstack/react-form";
import { Skeleton } from "boneyard-js/react";
import { useCallback } from "react";
import {
   buildFormOptionsParams,
   createDefaultValues,
   endpoint,
   transformCreatePayload,
   type ContentOptions,
   type MatakuliahKurikulumOption,
} from "../utils";

export default function Index() {
   const form = useAppForm({
      defaultValues: createDefaultValues,
      onSubmit: ({ value }) => {
         const payload = transformCreatePayload(value);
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

   return (
      <Skeleton loading={isLoadingOptions} name="data_pelengkap_rekomendasi_mata_kuliah_mitra_forms">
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
                           onChange: () => form.setFieldValue("id_matakuliah_kurikulum", []),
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
                           onChange: () => form.setFieldValue("id_matakuliah_kurikulum", []),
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
                           onChange: ({ value }) => (value.length > 0 ? undefined : "Pilih minimal satu mata kuliah"),
                        }}
                     >
                        {(field) => {
                           const fieldError = getFieldError(field);

                           return (
                              <Field className="col-12" data-invalid={!!fieldError}>
                                 <FieldContent>
                                    <FieldLabel>
                                       Mata Kuliah{field.state.value.length > 0 && ` (${field.state.value.length} dipilih)`}
                                    </FieldLabel>
                                    {isKurikulumSelected ? (
                                       <DataTable
                                          key={`${idProgramStudi}-${idTahunKurikulum}`}
                                          columns={columnsMatakuliah}
                                          data={contentOptions?.matakuliah_kurikulum ?? []}
                                          usePagination={false}
                                          enableRowSelection
                                          getRowId={(row) => String(row.id)}
                                          onSelectionChange={(ids) => field.handleChange(ids)}
                                       />
                                    ) : (
                                       <p className="text-muted-foreground text-sm">
                                          Pilih program studi dan tahun kurikulum terlebih dahulu.
                                       </p>
                                    )}
                                    {fieldError && <FieldError>{fieldError}</FieldError>}
                                 </FieldContent>
                              </Field>
                           );
                        }}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </CardForms>
      </Skeleton>
   );
}

const columnsMatakuliah = defineColumns<MatakuliahKurikulumOption>()([
   {
      id: "select",
      header: ({ table }) => (
         <div className="flex items-center justify-center">
            <Checkbox
               checked={table.getIsAllPageRowsSelected() ? true : table.getIsSomePageRowsSelected() ? "indeterminate" : false}
               onCheckedChange={(checked) => table.toggleAllPageRowsSelected(!!checked)}
            />
         </div>
      ),
      cell: ({ row }) => (
         <div className="flex items-center justify-center">
            <Checkbox checked={row.getIsSelected()} onCheckedChange={row.getToggleSelectedHandler()} />
         </div>
      ),
      meta: {
         className: "text-center w-10",
      },
   },
   {
      header: "kode",
      accessorKey: "matakuliah.kode",
   },
   {
      header: "nama mata kuliah",
      accessorKey: "matakuliah.nama",
   },
   {
      header: "sks",
      accessorKey: "matakuliah.sks",
      meta: {
         className: "text-center w-20",
      },
   },
   {
      header: "semester",
      accessorKey: "semester",
      meta: {
         className: "text-center w-25",
      },
   },
]);
