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
import { DataTable } from "@/components/data-table";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldContent, FieldError, FieldGroup, FieldLabel, FieldSet } from "@/components/ui/field";
import { defineColumns } from "@/lib/define-columns";
import { useCallback } from "react";
import {
   buildFormOptionsParams,
   createDefaultValues,
   endpoint,
   transformCreatePayload,
   usePerguruanTinggiOptions,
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

   const {
      options: optionsPerguruanTinggi,
      setSearch: setSearchPerguruanTinggi,
      isLoading: isLoadingPerguruanTinggi,
   } = usePerguruanTinggiOptions();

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

   const isInitialLoading = useInitialLoading(isLoadingOptions);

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
                           onChange: () => form.setFieldValue("id_matakuliah_kurikulum", []),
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
                           onChange: () => form.setFieldValue("id_matakuliah_kurikulum", []),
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
                                          key={`${idProgramStudiAsal}-${idTahunKurikulumAsal}`}
                                          columns={columnsMatakuliah}
                                          data={contentOptions?.matakuliah_kurikulum ?? []}
                                          usePagination={false}
                                          enableRowSelection
                                          getRowId={(row) => String(row.id)}
                                          onSelectionChange={(ids) => field.handleChange(ids)}
                                       />
                                    ) : (
                                       <p className="text-muted-foreground text-sm">
                                          Pilih program studi asal dan tahun kurikulum asal terlebih dahulu.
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
