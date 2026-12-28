import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { appFormValues, endpoint, type ContentDetail, type ContentOptionsFormsDetail } from "../../utils";
import { withForm } from "@/hooks/form";
import { DataTable } from "@/components/data-table";
import {
   mapMatakuliahKonversiToFormValues,
   matakuliahKonversiFormDefaults,
   type MatakuliahKonversiFormValues,
} from "@/lib/types/matakuliah_konversi";
import { defineColumns } from "@/lib/define-columns";
import { TableCell, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { getFieldError } from "@/hooks/get-field-error";
import { enumToLabel, joinNullable, useSelectOptions } from "@/lib/utils";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { useEffect } from "react";
import keyBy from "lodash/keyBy";
import DataTableAction from "@/components/data-table-action";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { Skeleton } from "boneyard-js/react";

export const Forms = withForm({
   defaultValues: appFormValues,
   props: {
      id_riwayat_pendidikan: "" as string,
   },
   render: function Render({ form, id_riwayat_pendidikan }) {
      const { content, isLoading } = useGetQueryDetail<ContentDetail>({
         id: id_riwayat_pendidikan,
         endpoint,
      });

      const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptionsFormsDetail>({
         endpoint,
         id: "options-forms-detail",
         params: {
            id_tahun_kurikulum: String(content.id_tahun_kurikulum),
            id_program_studi: String(content.id_prodi),
         },
      });

      const optionsSkalaNilai = useSelectOptions(contentOptions?.skala_nilai_kurikulum, "id_skala_nilai", "skala_nilai.grade");
      const optionsIyaTidak = useSelectOptions(
         Object.keys(iya_tidak).map((item) => ({
            value: item,
            label: enumToLabel(item).toUpperCase(),
         })),
         "value",
         "label",
      );
      const optionsMatakuliah = useSelectOptions(
         contentOptions?.matakuliah_kurikulum?.map((item) => ({
            ...item,
            label: joinNullable(item.matakuliah.kode, item.matakuliah.nama),
         })) ?? [],
         "id",
         "label",
      );

      useEffect(() => {
         if (isLoading || !content) return;

         const { matakuliah_konversi } = content;
         const { skala_nilai_kurikulum } = contentOptions;
         const skalaNilai = keyBy(skala_nilai_kurikulum, "skala_nilai.grade");

         form.reset(
            {
               ...appFormValues,
               matakuliah_konversi:
                  matakuliah_konversi.map((item) => ({
                     ...mapMatakuliahKonversiToFormValues(item),
                     id: String(item.id),
                     id_riwayat_pendidikan,
                     id_skala_nilai: String(skalaNilai[item.nilai_huruf] ? skalaNilai[item.nilai_huruf]?.id_skala_nilai : ""),
                  })) ?? [],
            },
            { keepDefaultValues: true },
         );

         return () => {};
      }, [content, contentOptions, form, id_riwayat_pendidikan, isLoading]);

      const columns = (onDelete: (id: string) => void) =>
         defineColumns<MatakuliahKonversiFormValues & { id: string; id_skala_nilai: string }>()([
            {
               header: "aksi",
               meta: { className: "text-center w-10" },
               cell: ({ row }) => {
                  const { original } = row;

                  return (
                     <DataTableAction
                        id={String(row.index)}
                        useDetail={false}
                        useEdit={false}
                        onDelete={() => (original.id ? onDelete(original.id) : form.removeFieldValue("matakuliah_konversi", row.index))}
                     />
                  );
               },
            },
            {
               header: "nilai asal",
               meta: { className: "text-center" },
               columns: [
                  {
                     header: "kode mk",
                     meta: { className: "w-40" },
                     cell: ({ row }) => {
                        return (
                           <form.AppField name={`matakuliah_konversi[${row.index}].kode_mk_asal`}>
                              {(field) => <field.Input placeholder="Kode MK" error={getFieldError(field)} />}
                           </form.AppField>
                        );
                     },
                  },
                  {
                     header: "nama mk",
                     cell: ({ row }) => {
                        return (
                           <form.AppField name={`matakuliah_konversi[${row.index}].nama_mk_asal`}>
                              {(field) => <field.Input placeholder="Nama MK" error={getFieldError(field)} />}
                           </form.AppField>
                        );
                     },
                  },
                  {
                     header: "sks",
                     meta: { className: "text-center w-30" },
                     cell: ({ row }) => {
                        return (
                           <form.AppField name={`matakuliah_konversi[${row.index}].sks_mk_asal`}>
                              {(field) => <field.Input placeholder="SKS MK" error={getFieldError(field)} className="text-center" />}
                           </form.AppField>
                        );
                     },
                  },
                  {
                     header: "nilai huruf",
                     meta: { className: "text-center w-40" },
                     cell: ({ row }) => {
                        return (
                           <form.AppField name={`matakuliah_konversi[${row.index}].nilai_huruf_asal`}>
                              {(field) => (
                                 <field.Input placeholder="Nilai Huruf Asal" error={getFieldError(field)} className="text-center" />
                              )}
                           </form.AppField>
                        );
                     },
                  },
               ],
            },
            {
               header: "nilai konversi",
               meta: { className: "text-center" },
               columns: [
                  {
                     header: "mata kuliah",
                     cell: ({ row }) => {
                        return (
                           <form.AppField name={`matakuliah_konversi[${row.index}].id_matakuliah_kurikulum`}>
                              {(field) => (
                                 <field.Combobox placeholder="Mata Kuliah" error={getFieldError(field)} options={optionsMatakuliah} />
                              )}
                           </form.AppField>
                        );
                     },
                  },
                  {
                     header: "sks",
                     meta: { className: "text-center" },
                     cell: ({ row }) => {
                        return (
                           <form.Subscribe selector={(state) => state.values.matakuliah_konversi[row.index].id_matakuliah_kurikulum}>
                              {(value) => {
                                 const detailRow = optionsMatakuliah.find((e) => e.value === value);

                                 return detailRow && detailRow.matakuliah.sks;
                              }}
                           </form.Subscribe>
                        );
                     },
                  },
                  {
                     header: "nilai konversi",
                     meta: { className: "text-center w-40" },
                     cell: ({ row }) => {
                        return (
                           <form.AppField name={`matakuliah_konversi[${row.index}].id_skala_nilai`}>
                              {(field) => (
                                 <field.Select placeholder="Nilai Huruf" error={getFieldError(field)} options={optionsSkalaNilai} />
                              )}
                           </form.AppField>
                        );
                     },
                  },
                  {
                     header: "transkrip",
                     meta: { className: "text-center w-40" },
                     cell: ({ row }) => {
                        return (
                           <form.AppField name={`matakuliah_konversi[${row.index}].transkrip`}>
                              {(field) => <field.Select placeholder="Transkrip" error={getFieldError(field)} options={optionsIyaTidak} />}
                           </form.AppField>
                        );
                     },
                  },
               ],
            },
         ]);

      const handleDelete = useDeleteMutation({
         url: `${endpoint}/matakuliah-konversi`,
         refetchQuery: [[`${endpoint}/${id_riwayat_pendidikan}`]],
         params: {
            id_riwayat_pendidikan,
         },
      });

      return (
         <Skeleton loading={isLoading || isLoadingOptions} className="mt-4" name="data_table">
            <FieldSet className="mt-4">
               <FieldGroup className="gap-3">
                  <form.Field name="matakuliah_konversi" mode="array">
                     {(field) => {
                        const values = field.state?.value ?? [];

                        return (
                           <DataTable
                              total={values.length}
                              columns={columns((id: string) => handleDelete.mutate(id))}
                              data={values}
                              useTableFooter={true}
                              tableFooterNode={
                                 <>
                                    <TableRow>
                                       <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words" colSpan={9}>
                                          <Button
                                             className="h-7"
                                             onClick={() =>
                                                field.pushValue({
                                                   ...matakuliahKonversiFormDefaults,
                                                   id: "",
                                                   id_riwayat_pendidikan,
                                                   id_skala_nilai: "",
                                                })
                                             }
                                          >
                                             <Plus /> Tambah Mata Kuliah
                                          </Button>
                                       </TableCell>
                                    </TableRow>
                                 </>
                              }
                           />
                        );
                     }}
                  </form.Field>
               </FieldGroup>
            </FieldSet>
         </Skeleton>
      );
   },
});
