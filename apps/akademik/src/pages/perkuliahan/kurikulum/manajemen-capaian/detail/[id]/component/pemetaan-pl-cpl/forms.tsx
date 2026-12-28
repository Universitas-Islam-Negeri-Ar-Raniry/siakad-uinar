import { withForm } from "@/hooks/form";
import { initDefaultValue, type FormsValues } from "../../../../utils";
import type { ManajemenCapaian } from "@/lib/types/manajemen_capaian";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { DataTable } from "@/components/data-table";
import { defineColumns } from "@/lib/define-columns";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { ManajemenCpl } from "@/lib/types/manajemen_cpl";
import type { ManajemenPl } from "@/lib/types/manajemen_pl";
import type { CellContext } from "@tanstack/react-table";
import type { PemetaanPlCpl } from "@/lib/types/pemetaan_pl_cpl";
import { useEffect } from "react";
import { Skeleton } from "boneyard-js/react";

export const PemetaanPLCPLForms = withForm({
   defaultValues: initDefaultValue("pemetaan-pl-cpl") as FormsValues,
   props: {
      endpoint: "" as string,
      content: {} as ManajemenCapaian,
   },
   render: function Render({ form, endpoint, content }) {
      const { content: contentDetail, isLoading } = useGetQueryDetail<{
         manajemen_cpl: ManajemenCpl[];
         manajemen_pl: ManajemenPl[];
         pemetaan_pl_cpl: PemetaanPlCpl[];
      }>({
         endpoint,
         params: {
            id_manajemen_capaian: String(content.id),
            id_tahun_kurikulum: String(content.id_tahun_kurikulum),
         },
      });

      useEffect(() => {
         if (!contentDetail || isLoading) return;

         const { pemetaan_pl_cpl } = contentDetail;

         pemetaan_pl_cpl.forEach((item) => {
            (form.setFieldValue as unknown as (name: string, value: boolean) => void)(
               `pemetaan_pl_cpl.${item.id_manajemen_pl}.${item.id_manajemen_cpl}`,
               Boolean(item.nilai > 0),
            );
         });
      }, [contentDetail, form, isLoading]);

      const headerCPL = contentDetail.manajemen_cpl.map((item) => ({
         header: item.kode,
         meta: {
            className: "text-center",
            tooltip: item.deskripsi,
         },
         cell: ({ row }: CellContext<ManajemenPl, unknown>) => {
            const { original } = row;

            return (
               <div className="flex justify-center">
                  <form.AppField name={`pemetaan_pl_cpl.${original.id}.${item.id}`}>
                     {(field) => (
                        <field.Checkbox
                           checked={Number(field.state.value) > 0}
                           onCheckedChange={(value) => {
                              (form.setFieldValue as unknown as (name: string, value: boolean) => void)(field.name, Boolean(value));
                           }}
                        />
                     )}
                  </form.AppField>
               </div>
            );
         },
      }));

      return (
         <Skeleton loading={isLoading} className="mt-4" name="data_table">
            <FieldSet className="mt-4">
               <FieldGroup className="gap-3">
                  <DataTable
                     usePagination={false}
                     total={contentDetail.manajemen_pl.length ?? 0}
                     columns={defineColumns<ManajemenPl>()([
                        {
                           header: "kode pl",
                           accessorKey: "kode",
                           meta: {
                              className: "text-center",
                           },
                        },
                        {
                           header: "profil lulusan",
                           accessorKey: "profil_lulusan",
                        },
                        {
                           header: "pemetaan pl -> cpl",
                           meta: {
                              className: "text-center",
                           },
                           columns: headerCPL,
                        },
                     ])}
                     data={contentDetail.manajemen_pl ?? []}
                  />
               </FieldGroup>
            </FieldSet>
         </Skeleton>
      );
   },
});
