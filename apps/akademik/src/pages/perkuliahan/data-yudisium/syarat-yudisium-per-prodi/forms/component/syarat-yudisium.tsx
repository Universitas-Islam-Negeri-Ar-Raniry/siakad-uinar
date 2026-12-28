import { withForm } from "@/hooks/form";
import { appFormsValues, type ContentOptionsForms } from "../../utils";
import { syaratYudisiumPerProdiFormDefaults, type SyaratYudisiumPerProdiFormValues } from "@/lib/types/syarat_yudisium_per_prodi";
import { DataTable } from "@/components/data-table";
import { defineColumns } from "@/lib/define-columns";
import { TableCell, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useSelectOptions } from "@/lib/utils";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";

export const SyaratYudisium = withForm({
   defaultValues: appFormsValues,
   props: {
      contentOptions: {} as ContentOptionsForms,
   },
   render: function Render({ form, contentOptions }) {
      const optionsSyaratYudisium = useSelectOptions(
         contentOptions?.syarat_yudisium?.map((item) => ({
            ...item,
            label: item.nama,
         })) ?? [],
         "id",
         "nama",
      );

      const columns = defineColumns<SyaratYudisiumPerProdiFormValues>()([
         {
            header: "nama syarat yudisium",
            cell: ({ row }) => {
               return (
                  <form.AppField
                     name={`syarat[${row.index}].id_syarat_yudisium`}
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsSyaratYudisium))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Combobox placeholder="Syarat Yudisium" options={optionsSyaratYudisium} error={getFieldError(field)} />
                     )}
                  </form.AppField>
               );
            },
         },
         {
            header: "keterangan",
            cell: ({ row }) => {
               return (
                  <form.Subscribe selector={(state) => state.values.syarat[row.index].id_syarat_yudisium}>
                     {(value) => {
                        const getKeterangan = optionsSyaratYudisium.find((e) => String(e.id) === String(value));

                        return getKeterangan && getKeterangan?.keterangan;
                     }}
                  </form.Subscribe>
               );
            },
         },
         {
            header: "upload",
            meta: { className: "text-center" },
            cell: ({ row }) => {
               return (
                  <form.AppField name={`syarat[${row.index}].upload_berkas`}>
                     {(field) => (
                        <div className="flex justify-center items-center gap-0 h-6">
                           <field.Checkbox
                              checked={field.state.value === "IYA"}
                              onCheckedChange={(value) => {
                                 form.setFieldValue(`syarat[${row.index}].upload_berkas`, value ? "IYA" : "TIDAK");
                              }}
                           />
                        </div>
                     )}
                  </form.AppField>
               );
            },
         },
         {
            header: "wajib",
            meta: { className: "text-center" },
            cell: ({ row }) => {
               return (
                  <form.AppField name={`syarat[${row.index}].wajib`}>
                     {(field) => (
                        <div className="flex justify-center items-center gap-0 h-6">
                           <field.Checkbox
                              checked={field.state.value === "IYA"}
                              onCheckedChange={(value) => {
                                 form.setFieldValue(`syarat[${row.index}].wajib`, value ? "IYA" : "TIDAK");
                              }}
                           />
                        </div>
                     )}
                  </form.AppField>
               );
            },
         },
      ]);

      return (
         <form.Field name="syarat" mode="array">
            {(value) => {
               const values = value.state?.value ?? [];

               return (
                  <DataTable
                     total={values.length}
                     usePagination={false}
                     data={values}
                     columns={columns}
                     useTableFooter={true}
                     tableFooterNode={
                        <TableRow>
                           <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words" colSpan={4}>
                              <Button
                                 className="h-7"
                                 onClick={() =>
                                    value.pushValue({
                                       ...syaratYudisiumPerProdiFormDefaults,
                                    })
                                 }
                              >
                                 <Plus /> Tambah Syarat
                              </Button>
                           </TableCell>
                        </TableRow>
                     }
                  />
               );
            }}
         </form.Field>
      );
   },
});
