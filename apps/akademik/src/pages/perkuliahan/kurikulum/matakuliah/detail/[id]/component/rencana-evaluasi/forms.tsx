import { withForm } from "@/hooks/form";
import { appFormValues, endpoint, type RencanaEvaluasiRow } from "../../utils";
import type { Row } from "@tanstack/react-table";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import type { Matakuliah } from "@/lib/types/matakuliah";
import { DataTable } from "@/components/data-table";
import { TableCell, TableRow } from "@/components/ui/table";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { mapRencanaEvaluasiToFormValues, rencanaEvaluasiFormDefaults, type RencanaEvaluasi } from "@/lib/types/rencana_evaluasi";
import { mapRencanaEvaluasiCpmkToFormValues, rencanaEvaluasiCpmkFormDefaults } from "@/lib/types/rencana_evaluasi_cpmk";
import type { PemetaanCpmk } from "@/lib/types/pemetaan_cpmk";
import { useSelectOptions } from "@/lib/utils";
import { defineColumns } from "@/lib/define-columns";
import { mapUnsurNilaiToFormValues, unsurNilaiFormDefaults, type UnsurNilai } from "@/lib/types/unsur_nilai";
import {
   mapSyaratLulusEvaluasiToFormValues,
   syaratLulusEvaluasiFormDefaults,
   type SyaratLulusEvaluasi,
} from "@/lib/types/syarat_lulus_evaluasi";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useEffect } from "react";
import { mapMetodeEvaluasiToFormValues, metodeEvaluasiFormDefaults } from "@/lib/types/metode_evaluasi";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { Skeleton } from "boneyard-js/react";

export const RencanaEvaluasiForms = withForm({
   defaultValues: appFormValues(),
   props: {
      content: {} as Matakuliah & { periode_aktif: number },
   },
   render: function Render({ form, content }) {
      const { isLoading: isLoadingDetail, content: contentDetail } = useGetQueryDetail<{
         rencana_evaluasi: RencanaEvaluasi[];
         pemetaan_cpmk: PemetaanCpmk[];
      }>({
         endpoint,
         id: "rencana-evaluasi",
         params: {
            id_matakuliah: String(content.id),
            id_tahun_kurikulum: String(content.id_tahun_kurikulum),
            id_program_studi: String(content.id_program_studi),
            id_periode: String(content.periode_aktif),
         },
      });

      const { isLoading: isLoadingOptions, content: contentOptions } = useGetQueryDetail<{
         unsur_nilai: UnsurNilai[];
         syarat_lulus_evaluasi: SyaratLulusEvaluasi[];
      }>({
         endpoint: `${endpoint}/rencana-evaluasi`,
         id: "options",
      });

      const optionsUnsurNilai = useSelectOptions(
         contentOptions?.unsur_nilai?.map((item) => ({
            value: String(item.id),
            label: item.nama,
            metode_evaluasi: item.metode_evaluasi?.nama,
         })),
         "value",
         "label",
         {
            metode_evaluasi: "metode_evaluasi",
         },
      );
      const optionsSyaratLulus = useSelectOptions(contentOptions?.syarat_lulus_evaluasi, "id", "nama");

      useEffect(() => {
         if (isLoadingDetail && !contentDetail) return;

         form.reset(
            {
               ...appFormValues(),
               rencana_evaluasi:
                  contentDetail?.rencana_evaluasi?.map((item) => {
                     const { unsur_nilai, rencana_evaluasi_cpmk, syarat_lulus_evaluasi, ...rencanaEvaluasiValue } = item;
                     const { metode_evaluasi, ...unsurNilaiValue } = unsur_nilai;

                     return {
                        ...mapRencanaEvaluasiToFormValues(rencanaEvaluasiValue),
                        unsur_nilai: {
                           ...mapUnsurNilaiToFormValues(unsurNilaiValue),
                           metode_evaluasi: mapMetodeEvaluasiToFormValues(metode_evaluasi),
                        },
                        rencana_evaluasi_cpmk: rencana_evaluasi_cpmk?.map((rec) => mapRencanaEvaluasiCpmkToFormValues(rec)) ?? [],
                        syarat_lulus_evaluasi: mapSyaratLulusEvaluasiToFormValues(syarat_lulus_evaluasi),
                     };
                  }) ?? [],
            },
            { keepDefaultValues: true },
         );

         return () => {};
      }, [contentDetail, form, isLoadingDetail]);

      const columns = defineColumns<RencanaEvaluasiRow>()([
         {
            header: "unsur nilai",
            cell: ({ row }) => {
               return (
                  <form.AppField
                     name={`rencana_evaluasi[${row.index}].id_unsur_nilai`}
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsUnsurNilai))(String(value)),
                     }}
                  >
                     {(field) => <field.Combobox placeholder="Unsur nilai" options={optionsUnsurNilai} error={getFieldError(field)} />}
                  </form.AppField>
               );
            },
         },
         {
            header: "jenis evaluasi",
            cell: ({ row }) => {
               return (
                  <form.Subscribe selector={(state) => state.values.rencana_evaluasi[row.index]}>
                     {(value) => optionsUnsurNilai.find((e) => e.value === value.id_unsur_nilai)?.metode_evaluasi ?? ""}
                  </form.Subscribe>
               );
            },
         },
         ...contentDetail.pemetaan_cpmk.map((item, index) => ({
            header: item.kode,
            meta: {
               tooltip: item.deskripsi,
               className: "text-center",
            },
            cell: ({ row }: { row: Row<RencanaEvaluasiRow> }) => {
               return (
                  <form.AppField name={`rencana_evaluasi[${row.index}].rencana_evaluasi_cpmk[${index}].nilai`}>
                     {(field) => <field.Input placeholder="Nilai" className="text-center" />}
                  </form.AppField>
               );
            },
         })),
         {
            header: "bobot",
            meta: {
               className: "text-center",
            },
            cell: ({ row }) => {
               return (
                  <form.Subscribe selector={(state) => state.values.rencana_evaluasi[row.index].rencana_evaluasi_cpmk}>
                     {(value) => `${(value ?? []).reduce((total, item) => total + (Number(item.nilai) || 0), 0)}%`}
                  </form.Subscribe>
               );
            },
         },
         {
            header: "syarat lulus",
            cell: ({ row }) => {
               return (
                  <form.AppField
                     name={`rencana_evaluasi[${row.index}].id_syarat_lulus_evaluasi`}
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsSyaratLulus))(String(value)),
                     }}
                  >
                     {(field) => <field.Select placeholder="Syarat" options={optionsSyaratLulus} error={getFieldError(field)} />}
                  </form.AppField>
               );
            },
         },
      ]);

      return (
         <Skeleton loading={isLoadingDetail || isLoadingOptions} className="mt-4" name="data_table">
            <FieldSet className="mt-4">
               <FieldGroup className="gap-3">
                  <form.Field mode="array" name="rencana_evaluasi">
                     {(field) => {
                        const values = field.state?.value ?? [];

                        return (
                           <DataTable
                              usePagination={false}
                              total={values.length ?? 0}
                              columns={columns}
                              data={values ?? []}
                              useTableFooter={true}
                              tableFooterNode={
                                 <TableRow>
                                    <TableCell
                                       className="font-medium h-8 p-2 whitespace-normal wrap-break-words"
                                       colSpan={contentDetail.pemetaan_cpmk.length + 2}
                                    >
                                       <Button
                                          className="h-7"
                                          onClick={() =>
                                             field.pushValue({
                                                ...rencanaEvaluasiFormDefaults,
                                                id_matakuliah: String(content.id),
                                                id_periode: String(content.periode_aktif),
                                                id_program_studi: String(content.id_program_studi),
                                                id_tahun_kurikulum: String(content.id_tahun_kurikulum),
                                                unsur_nilai: {
                                                   ...unsurNilaiFormDefaults,
                                                   metode_evaluasi: metodeEvaluasiFormDefaults,
                                                },
                                                rencana_evaluasi_cpmk:
                                                   contentDetail?.pemetaan_cpmk?.map((item) => ({
                                                      ...rencanaEvaluasiCpmkFormDefaults,
                                                      id_pemetaan_cpmk: String(item.id),
                                                   })) ?? [],
                                                syarat_lulus_evaluasi: syaratLulusEvaluasiFormDefaults,
                                             })
                                          }
                                       >
                                          <Plus /> Tambah Metode Evaluasi
                                       </Button>
                                    </TableCell>
                                    <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                       <form.Subscribe selector={(state) => state.values.rencana_evaluasi}>
                                          {(value) =>
                                             `${(value ?? [])
                                                .flatMap((item) => item.rencana_evaluasi_cpmk ?? [])
                                                .reduce((total, item) => total + (Number(item.nilai) || 0), 0)}%`
                                          }
                                       </form.Subscribe>
                                    </TableCell>
                                    <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center" />
                                 </TableRow>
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
