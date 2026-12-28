import { DataTable } from "@/components/data-table";
import { withForm } from "@/hooks/form";
import { endpoint, formDefaultValues } from "../../utils";
import { defineColumns } from "@/lib/define-columns";
import { useGetQuery } from "@/hooks/use-get-query";
import { useEffect } from "react";
import { mapPredikatKelulusanToFormValues, predikatKelulusanFormDefaults, type PredikatKelulusan } from "@/lib/types/predikat_kelulusan";
import { TableCell, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { getFieldError } from "@/hooks/get-field-error";

export const FormsPredikatKelulusan = withForm({
   defaultValues: formDefaultValues("predikat-kelulusan"),
   props: {
      id_kurikulum_prodi: "" as string,
   },
   render: function Render({ id_kurikulum_prodi, form }) {
      const { results, isLoading } = useGetQuery<PredikatKelulusan>({
         endpoint: `${endpoint}/predikat-kelulusan`,
         params: { id_kurikulum_prodi },
         usePagination: false,
      });

      const columns = defineColumns()([
         {
            header: "kode",
            meta: { className: "text-center" },
            cell: ({ row }) => {
               return (
                  <form.AppField name={`predikat_kelulusan[${row.index}].kode`}>
                     {(field) => <field.Input className="text-center" error={getFieldError(field)} />}
                  </form.AppField>
               );
            },
         },
         {
            header: "nama predikat (ind)",
            cell: ({ row }) => {
               return (
                  <form.AppField name={`predikat_kelulusan[${row.index}].nama_id`}>
                     {(field) => <field.Input error={getFieldError(field)} />}
                  </form.AppField>
               );
            },
         },
         {
            header: "nama predikat (eng)",
            cell: ({ row }) => {
               return (
                  <form.AppField name={`predikat_kelulusan[${row.index}].nama_en`}>
                     {(field) => <field.Input error={getFieldError(field)} />}
                  </form.AppField>
               );
            },
         },
         {
            header: "ipk minimal",
            meta: { className: "text-center" },
            cell: ({ row }) => {
               return (
                  <form.AppField name={`predikat_kelulusan[${row.index}].ipk_minimal`}>
                     {(field) => <field.Input className="text-center" error={getFieldError(field)} type="number" />}
                  </form.AppField>
               );
            },
         },
         {
            header: "ipk maksimal",
            meta: { className: "text-center" },
            cell: ({ row }) => {
               return (
                  <form.AppField name={`predikat_kelulusan[${row.index}].ipk_maksimal`}>
                     {(field) => <field.Input className="text-center" error={getFieldError(field)} type="number" />}
                  </form.AppField>
               );
            },
         },
         {
            header: "masa studi",
            meta: { className: "text-center" },
            cell: ({ row }) => {
               return (
                  <form.AppField name={`predikat_kelulusan[${row.index}].masa_studi`}>
                     {(field) => <field.Input className="text-center" type="number" />}
                  </form.AppField>
               );
            },
         },
      ]);

      useEffect(() => {
         if (isLoading || !results) return;
         form.reset(
            {
               id_kurikulum_prodi,
               predikat_kelulusan: results?.map((item) => mapPredikatKelulusanToFormValues(item)) ?? [],
            },
            { keepDefaultValues: true },
         );

         return () => {};
      }, [form, id_kurikulum_prodi, isLoading, results]);

      if (isLoading) {
         return <div>loading...</div>;
      }

      return (
         <form.Field name="predikat_kelulusan" mode="array">
            {(selector) => {
               const values = selector.state?.value ?? [];

               return (
                  <DataTable
                     className="mt-4"
                     usePagination={false}
                     data={values}
                     columns={columns}
                     total={values.length ?? 0}
                     useTableFooter={true}
                     tableFooterNode={
                        <>
                           <TableRow>
                              <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words" colSpan={6}>
                                 <Button
                                    className="h-7"
                                    onClick={() =>
                                       selector.pushValue({
                                          ...predikatKelulusanFormDefaults,
                                       })
                                    }
                                 >
                                    <Plus /> Tambah Predikat
                                 </Button>
                              </TableCell>
                           </TableRow>
                        </>
                     }
                  />
               );
            }}
         </form.Field>
      );
   },
});
