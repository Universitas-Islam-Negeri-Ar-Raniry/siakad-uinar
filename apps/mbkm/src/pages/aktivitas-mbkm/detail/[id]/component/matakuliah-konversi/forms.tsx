import { DataTable } from "@/components/data-table";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldContent, FieldError, FieldGroup, FieldLabel, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { defineColumns } from "@/lib/define-columns";
import { Skeleton } from "boneyard-js/react";
import {
   defaultValuesMatakuliahKonversi,
   endpointMatakuliahKonversi,
   type MatakuliahKonversiFormOptions,
   type MatakuliahKurikulumOption,
} from "../../../../utils";

export const FormsMatakuliahKonversi = withForm({
   defaultValues: defaultValuesMatakuliahKonversi,
   props: {
      id_aktivitas_mbkm: "" as string,
   },
   render: function Render({ form, id_aktivitas_mbkm }) {
      const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<MatakuliahKonversiFormOptions>({
         endpoint: endpointMatakuliahKonversi,
         id: "form-options",
         params: { id_aktivitas_mbkm },
      });

      return (
         <Skeleton loading={isLoadingOptions} name="aktivitas_mbkm_detail_matakuliah_konversi_forms">
            <FieldSet className="mt-4">
               <FieldGroup className="gap-3">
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
                                    <DataTable
                                       columns={columnsMatakuliah}
                                       data={contentOptions?.matakuliah_kurikulum ?? []}
                                       usePagination={false}
                                       enableRowSelection
                                       getRowId={(row) => String(row.id)}
                                       onSelectionChange={(ids) => field.handleChange(ids)}
                                    />
                                    {fieldError && <FieldError>{fieldError}</FieldError>}
                                 </FieldContent>
                              </Field>
                           );
                        }}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </Skeleton>
      );
   },
});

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
      meta: {
         className: "w-40",
      },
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
