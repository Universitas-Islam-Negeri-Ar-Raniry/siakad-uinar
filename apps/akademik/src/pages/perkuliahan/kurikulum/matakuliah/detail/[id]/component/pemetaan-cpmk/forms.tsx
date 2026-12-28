import { FieldGroup, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { ManajemenCpl } from "@/lib/types/manajemen_cpl";
import type { Matakuliah } from "@/lib/types/matakuliah";
import { mapPemetaanCpmkToFormValues, pemetaanCpmkFormDefaults, type PemetaanCpmk } from "@/lib/types/pemetaan_cpmk";
import { endpoint, appFormValues, type PemetaanCPMKRow } from "../../utils";
import { defineColumns } from "@/lib/define-columns";
import { Separator } from "@/components/ui/separator";
import { DataTable } from "@/components/data-table";
import { TableCell, TableRow } from "@/components/ui/table";
import { useEffect } from "react";
import { mapPemetaanCpmkCplToFormValues, pemetaanCpmkCplFormDefaults } from "@/lib/types/pemetaan_cpmk_cpl";
import { getFieldError } from "@/hooks/get-field-error";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { composeValidators, required } from "@/hooks/validation-schema";
import { Skeleton } from "boneyard-js/react";

export const PemetaanCPMKForms = withForm({
   defaultValues: appFormValues(),
   props: {
      content: {} as Matakuliah & { periode_aktif: number },
   },
   render: function Render({ form, content }) {
      const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<{
         pemetaan_cpmk: PemetaanCpmk[];
         manajemen_cpl: ManajemenCpl[];
      }>({
         endpoint,
         id: "pemetaan-cpmk",
         params: {
            id_program_studi: String(content.id_program_studi),
            id_tahun_kurikulum: String(content.id_tahun_kurikulum),
            id_matakuliah: String(content.id),
         },
      });

      const columns = defineColumns<PemetaanCPMKRow>()([
         {
            header: "kode cpmk",
            meta: {
               className: "text-center",
            },
            cell: ({ row }) => {
               return (
                  <form.AppField
                     name={`pemetaan_cpmk[${row.index}].kode`}
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input className="text-center h-7" error={getFieldError(field)} placeholder="Kode CPMK" />}
                  </form.AppField>
               );
            },
         },
         {
            header: "deskripsi",
            cell: ({ row }) => {
               return (
                  <>
                     <form.AppField
                        name={`pemetaan_cpmk[${row.index}].deskripsi`}
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => <field.TextArea error={getFieldError(field)} placeholder="Bahasa Indonesia" />}
                     </form.AppField>
                     <Separator className="mt-2 mb-2" />
                     <form.AppField name={`pemetaan_cpmk[${row.index}].deskripsi_en`}>
                        {(field) => <field.TextArea placeholder="Bahasa Inggris" />}
                     </form.AppField>
                  </>
               );
            },
         },
         {
            header: "target",
            meta: {
               className: "text-center w-25",
            },
            cell: ({ row }) => {
               return (
                  <form.AppField name={`pemetaan_cpmk[${row.index}].target`}>
                     {(field) => <field.Input placeholder="Target" className="h-7 text-center" />}
                  </form.AppField>
               );
            },
         },
         {
            header: "cpmk -> cpl",
            meta: {
               className: "text-center min-w-40",
            },
            columns:
               contentDetail?.manajemen_cpl?.map((mc, index) => ({
                  header: mc.kode,
                  meta: {
                     className: "text-center",
                  },
                  cell: ({ row }) => {
                     return (
                        <form.AppField name={`pemetaan_cpmk[${row.index}].pemetaan_cpmk_cpl[${index}].nilai`}>
                           {(field) => <field.Input placeholder="Nilai" className="text-center h-7" />}
                        </form.AppField>
                     );
                  },
               })) ?? [],
         },
         {
            header: "bobot",
            meta: {
               className: "text-center",
            },
            cell: ({ row }) => {
               return (
                  <form.Subscribe selector={(state) => state.values.pemetaan_cpmk[row.index].pemetaan_cpmk_cpl}>
                     {(pcc) => `${(pcc ?? []).reduce((total, item) => total + (Number(item.nilai) || 0), 0)}%`}
                  </form.Subscribe>
               );
            },
         },
      ]);

      useEffect(() => {
         if (isLoadingDetail && !contentDetail) return;

         form.reset(
            {
               ...appFormValues(),
               pemetaan_cpmk:
                  contentDetail?.pemetaan_cpmk?.map((item) => {
                     const { pemetaan_cpmk_cpl, ...res } = item;

                     return {
                        ...mapPemetaanCpmkToFormValues(res),
                        pemetaan_cpmk_cpl: pemetaan_cpmk_cpl.map((pcc) => mapPemetaanCpmkCplToFormValues(pcc)) ?? [],
                     };
                  }) ?? [],
            },
            { keepDefaultValues: true },
         );

         return () => {};
      }, [contentDetail, form, isLoadingDetail]);

      return (
         <Skeleton loading={isLoadingDetail} className="mt-4" name="data_table">
            <FieldSet className="mt-4">
               <FieldGroup className="gap-3">
                  <form.Field mode="array" name="pemetaan_cpmk">
                     {(field) => {
                        const values = field.state?.value ?? [];

                        return (
                           <DataTable
                              showTotal={false}
                              columns={columns}
                              data={values}
                              usePagination={false}
                              useTableFooter={true}
                              tableFooterNode={
                                 <>
                                    <TableRow>
                                       <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words" colSpan={4}>
                                          <Button
                                             className="h-7"
                                             onClick={() =>
                                                field.pushValue({
                                                   ...pemetaanCpmkFormDefaults,
                                                   id_matakuliah: String(content.id),
                                                   id_program_studi: String(content.id_program_studi),
                                                   id_tahun_kurikulum: String(content.id_tahun_kurikulum),
                                                   pemetaan_cpmk_cpl:
                                                      contentDetail.manajemen_cpl.map((item) => ({
                                                         ...pemetaanCpmkCplFormDefaults,
                                                         id_pemetaan_cpmk: "",
                                                         id_manajemen_cpl: String(item.id),
                                                         nilai: "",
                                                      })) ?? [],
                                                })
                                             }
                                          >
                                             <Plus /> Tambah CPMK
                                          </Button>
                                       </TableCell>
                                       <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                          <form.Subscribe selector={(state) => state.values.pemetaan_cpmk}>
                                             {(pemetaanCpmk) =>
                                                `${(pemetaanCpmk ?? [])
                                                   .flatMap((row) => row.pemetaan_cpmk_cpl ?? [])
                                                   .reduce((total, item) => total + (Number(item.nilai) || 0), 0)}%`
                                             }
                                          </form.Subscribe>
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
