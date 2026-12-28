import { FieldGroup, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { Matakuliah } from "@/lib/types/matakuliah";
import { mapPemetaanCplMkToFormValues, type PemetaanCplMk } from "@/lib/types/pemetaan_cpl_mk";
import { endpoint, appFormValues, type PemetaanCplRow } from "../../utils";
import { DataTable } from "@/components/data-table";
import { defineColumns } from "@/lib/define-columns";
import { useEffect, useMemo } from "react";
import { Separator } from "@/components/ui/separator";
import { mapManajemenCplToFormValues } from "@/lib/types/manajemen_cpl";
import { mapKategoriCplToFormValues } from "@/lib/types/kategori_cpl";
import { Skeleton } from "boneyard-js/react";

export const EditForms = withForm({
   defaultValues: appFormValues(),
   props: {
      content: {} as Matakuliah,
   },
   render: function Render({ form, content }) {
      const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<PemetaanCplMk[]>({
         endpoint,
         id: "pemetaan-cpl",
         params: {
            id_matakuliah: String(content.id),
            id_tahun_kurikulum: String(content.id_tahun_kurikulum),
         },
      });

      useEffect(() => {
         if (!isLoadingDetail && contentDetail) {
            const mapping = contentDetail.map((item) => {
               const { manajemen_cpl, ...res } = item;

               return {
                  ...mapPemetaanCplMkToFormValues(res),
                  manajemen_cpl: {
                     ...mapManajemenCplToFormValues(manajemen_cpl),
                     kategori_cpl: mapKategoriCplToFormValues(manajemen_cpl.kategori_cpl),
                  },
               };
            });

            form.reset(
               { ...appFormValues(), pemetaan_cpl_mk: mapping },
               {
                  keepDefaultValues: true,
               },
            );
         }
         return () => {};
      }, [contentDetail, form, isLoadingDetail]);

      const columns = useMemo(
         () =>
            defineColumns<PemetaanCplRow>()([
               {
                  header: "",
                  meta: {
                     className: "text-center w-15",
                  },
                  cell: ({ row }) => {
                     return (
                        <div className="flex justify-center">
                           <form.AppField name={`pemetaan_cpl_mk[${row.index}].is_digunakan`}>
                              {(field) => (
                                 <field.Checkbox
                                    checked={field.state.value === "IYA"}
                                    onCheckedChange={(value) => {
                                       form.setFieldValue(`pemetaan_cpl_mk[${row.index}].is_digunakan`, value ? "IYA" : "TIDAK");
                                    }}
                                 />
                              )}
                           </form.AppField>
                        </div>
                     );
                  },
               },
               {
                  header: "kode cpl",
                  accessorFn: (row) => row.manajemen_cpl.kode,
                  meta: {
                     className: "text-center w-30",
                  },
               },
               {
                  header: "kategori",
                  accessorFn: (row) => row.manajemen_cpl.kategori_cpl?.nama,
               },
               {
                  header: "Capaian Pembelajaran Lulusan (CPL)",
                  cell: ({ row }) => {
                     const { original } = row;
                     const deskripsi_en = original.manajemen_cpl.deskripsi_en;

                     return (
                        <>
                           <div>{original.manajemen_cpl.deskripsi}</div>
                           {deskripsi_en && (
                              <>
                                 <Separator className="mt-2" />
                                 <div className="mt-2 italic">{deskripsi_en}</div>
                              </>
                           )}
                        </>
                     );
                  },
               },
            ]),
         [form],
      );

      return (
         <Skeleton loading={isLoadingDetail} className="mt-4" name="data_table">
            <FieldSet className="mt-4">
               <FieldGroup className="gap-3">
                  <form.Field mode="array" name="pemetaan_cpl_mk">
                     {(field) => <DataTable total={field.state.value?.length ?? 0} columns={columns} data={field.state.value ?? []} />}
                  </form.Field>
               </FieldGroup>
            </FieldSet>
         </Skeleton>
      );
   },
});
