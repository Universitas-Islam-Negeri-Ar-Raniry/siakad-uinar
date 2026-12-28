import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { withForm } from "@/hooks/form";
import { appFormsValuesDetail, endpoint, type ContentOptionsForms } from "../../../../utils";
import { enumToLabel, useSelectOptions } from "@/lib/utils";
import { jenis_komposisi_nilai_ta, type JenisKomposisiNilaiTa } from "@/lib/types/jenis_komposisi_nilai_ta";
import { useEffect } from "react";
import { komponenKomposisiNilaiTaFormDefaults, type KomponenKomposisiNilaiTa } from "@/lib/types/komponen_komposisi_nilai_ta";
import { DataTable } from "@/components/data-table";
import { defineColumns } from "@/lib/define-columns";
import {
   komposisiNilaiTugasAkhirFormDefaults,
   mapKomposisiNilaiTugasAkhirToFormValues,
   type KomposisiNilaiTugasAkhir,
   type KomposisiNilaiTugasAkhirFormValues,
} from "@/lib/types/komposisi_nilai_tugas_akhir";
import { TableCell, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { getFieldError } from "@/hooks/get-field-error";
import _ from "lodash";
import { Skeleton } from "boneyard-js/react";

type DetailKomposisiNilai = Record<Lowercase<JenisKomposisiNilaiTa>, KomposisiNilaiTugasAkhirFormValues[]>;

const jenisKomposisiOptions = Object.keys(jenis_komposisi_nilai_ta).map((item) => ({
   value: item,
   label: enumToLabel(item),
}));

export const FormKomposisiNilai = withForm({
   defaultValues: appFormsValuesDetail,
   props: {
      id_aturan_tugas_akhir: "" as string,
   },
   render: function Render({ form, id_aturan_tugas_akhir }) {
      const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptionsForms>({
         endpoint: `${endpoint}/komposisi-nilai-tugas-akhir`,
         id: "options-forms",
      });

      const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<{
         komposisi_nilai_tugas_akhir: KomposisiNilaiTugasAkhir[];
         komponen_komposisi_nilai_ta: KomponenKomposisiNilaiTa[];
      }>({
         endpoint: `${endpoint}/komposisi-nilai-tugas-akhir`,
         params: { id_aturan_tugas_akhir },
      });

      const optionsUnsurNilai = useSelectOptions(contentOptions?.unsur_nilai_tugas_akhir ?? [], "id", "nama");
      const optionsJenisKomposisi = useSelectOptions(jenisKomposisiOptions, "value", "label");

      useEffect(() => {
         if (isLoadingOptions || isLoadingDetail || !contentOptions) return;

         const komposisiByJenis = _.groupBy(contentDetail.komposisi_nilai_tugas_akhir ?? [], "jenis");
         const komponenByJenis = _.keyBy(contentDetail.komponen_komposisi_nilai_ta ?? [], "jenis");

         const komposisi_nilai = optionsJenisKomposisi.map((item) => {
            const komponen = komponenByJenis[item.value];

            const detail = Object.values(jenis_komposisi_nilai_ta).reduce((acc, jenis) => {
               const rows = jenis === item.value ? (komposisiByJenis[jenis] ?? []) : [];

               return {
                  ...acc,
                  [jenis.toLowerCase() as Lowercase<JenisKomposisiNilaiTa>]: rows.map((row) =>
                     mapKomposisiNilaiTugasAkhirToFormValues(row),
                  ),
               };
            }, {} as DetailKomposisiNilai);

            return {
               ...komponenKomposisiNilaiTaFormDefaults,
               id_aturan_tugas_akhir,
               jenis: item.value,
               persentase: String(komponen?.persentase ?? "0"),
               checked: Boolean(komponen),
               ...detail,
            };
         });

         form.reset(
            {
               ...appFormsValuesDetail,
               komposisi_nilai,
            },
            { keepDefaultValues: true },
         );
      }, [contentDetail, contentOptions, form, id_aturan_tugas_akhir, isLoadingDetail, isLoadingOptions, optionsJenisKomposisi]);

      return (
         <Skeleton loading={isLoadingOptions || isLoadingDetail} name="perkuliahan_data_tugas_akhir_aturan_detail_forms_komposisi_nilai">
            <div className="mt-4">
               <Separator />
               <FieldSet className="mt-4">
                  <FieldLegend>Komposisi Nilai Tugas Akhir</FieldLegend>
                  <FieldGroup className="gap-3">
                     <div className="row">
                        <form.Field mode="array" name="komposisi_nilai">
                           {(field) => {
                              const values = field.state.value ?? [];

                              return values.map((item, idx) => {
                                 return (
                                    <form.Subscribe key={item.jenis} selector={(state) => state.values.komposisi_nilai[idx]?.checked}>
                                       {(checked) => (
                                          <form.AppField name={`komposisi_nilai[${idx}].persentase`}>
                                             {(field) => (
                                                <field.InputGroup
                                                   type="number"
                                                   col="2"
                                                   label={enumToLabel(item.jenis)}
                                                   disabled={!checked}
                                                   autoFocus={true}
                                                   groupAddon={
                                                      <form.AppField name={`komposisi_nilai[${idx}].checked`}>
                                                         {(addonField) => (
                                                            <addonField.Checkbox
                                                               checked={addonField.state.value}
                                                               onCheckedChange={(value) => addonField.handleChange(Boolean(value))}
                                                            />
                                                         )}
                                                      </form.AppField>
                                                   }
                                                />
                                             )}
                                          </form.AppField>
                                       )}
                                    </form.Subscribe>
                                 );
                              });
                           }}
                        </form.Field>
                     </div>
                  </FieldGroup>
               </FieldSet>
               <form.Field mode="array" name="komposisi_nilai">
                  {(field) => {
                     const values = field.state.value ?? [];

                     return values.map((item, idx) => {
                        const jenisKey = item.jenis.toLowerCase() as Lowercase<JenisKomposisiNilaiTa>;

                        return (
                           <form.Subscribe key={item.jenis} selector={(state) => state.values.komposisi_nilai[idx]?.checked}>
                              {(checked) => {
                                 if (!checked) return null;

                                 return (
                                    <form.Field mode="array" name={`komposisi_nilai[${idx}].${jenisKey}`}>
                                       {(komposisiField) => {
                                          const rows = komposisiField.state.value ?? [];

                                          return (
                                             <DataTable
                                                className="mt-4"
                                                usePagination={false}
                                                data={rows}
                                                total={rows.length}
                                                columns={defineColumns<KomposisiNilaiTugasAkhirFormValues>()([
                                                   {
                                                      header: "unsur nilai",
                                                      meta: { className: "text-center" },
                                                      columns: [
                                                         {
                                                            header: item.jenis,
                                                            cell: ({ row }) => {
                                                               return (
                                                                  <form.AppField
                                                                     name={`komposisi_nilai[${idx}].${jenisKey}[${row.index}].id_unsur_nilai_tugas_akhir`}
                                                                  >
                                                                     {(subField) => (
                                                                        <subField.Select
                                                                           placeholder="Unsur Nilai"
                                                                           options={optionsUnsurNilai}
                                                                           error={getFieldError(subField)}
                                                                        />
                                                                     )}
                                                                  </form.AppField>
                                                               );
                                                            },
                                                         },
                                                         {
                                                            header: "persentase",
                                                            meta: { className: "text-center w-50" },
                                                            cell: ({ row }) => {
                                                               return (
                                                                  <form.AppField
                                                                     name={`komposisi_nilai[${idx}].${jenisKey}[${row.index}].persentase`}
                                                                  >
                                                                     {(persentaseField) => (
                                                                        <persentaseField.Input
                                                                           type="number"
                                                                           placeholder="%"
                                                                           className="text-center"
                                                                           error={getFieldError(persentaseField)}
                                                                        />
                                                                     )}
                                                                  </form.AppField>
                                                               );
                                                            },
                                                         },
                                                      ],
                                                   },
                                                ])}
                                                useTableFooter={true}
                                                tableFooterNode={
                                                   <TableRow>
                                                      <TableCell
                                                         className="font-medium h-8 p-2 whitespace-normal wrap-break-words"
                                                         colSpan={2}
                                                      >
                                                         <Button
                                                            className="h-7"
                                                            onClick={() =>
                                                               komposisiField.pushValue({
                                                                  ...komposisiNilaiTugasAkhirFormDefaults,
                                                                  id_aturan_tugas_akhir,
                                                                  jenis: item.jenis,
                                                               })
                                                            }
                                                         >
                                                            <Plus /> Tambah Komposisi
                                                         </Button>
                                                      </TableCell>
                                                   </TableRow>
                                                }
                                             />
                                          );
                                       }}
                                    </form.Field>
                                 );
                              }}
                           </form.Subscribe>
                        );
                     });
                  }}
               </form.Field>
            </div>
         </Skeleton>
      );
   },
});
