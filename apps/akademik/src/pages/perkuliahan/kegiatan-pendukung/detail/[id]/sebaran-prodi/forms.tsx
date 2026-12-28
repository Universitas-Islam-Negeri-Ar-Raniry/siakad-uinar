import { withForm } from "@/hooks/form";
import { appFormValuesDetail, endpoint, type SebaranProdiFormValue, type SebaranProdiOption } from "../../../utils";
import { useGetQuery } from "@/hooks/use-get-query";
import { Field, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { useEffect } from "react";
import _ from "lodash";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { joinNullable } from "@/lib/utils";
import type { SebaranKegiatanPendukung } from "@/lib/types/sebaran_kegiatan_pendukung";
import { Skeleton } from "boneyard-js/react";

export const FormsSebaranProdi = withForm({
   defaultValues: appFormValuesDetail,
   props: {
      id_kegiatan_pendukung: "" as string,
   },
   render: function Render({ form, id_kegiatan_pendukung }) {
      const { results, isLoading } = useGetQuery<SebaranProdiOption>({
         endpoint: `${endpoint}/data-kegiatan/options-sebaran-prodi`,
         usePagination: false,
      });

      const { results: contentDetail, isLoading: isLoadingDetail } = useGetQuery<SebaranKegiatanPendukung>({
         endpoint: `${endpoint}/data-kegiatan/sebaran-prodi`,
         params: { id_kegiatan_pendukung },
         usePagination: false,
      });

      useEffect(() => {
         if (isLoading || isLoadingDetail || !results) return;

         const checkedProgramStudi = new Set(contentDetail.map((item) => item.id_program_studi));

         form.reset(
            {
               ...appFormValuesDetail,
               id_kegiatan_pendukung,
               sebaran_kegiatan_pendukung: results.map((item) => ({
                  ...item,
                  id_program_studi: String(item.id),
                  checked: checkedProgramStudi.has(item.id),
                  id_kegiatan_pendukung,
               })),
            },
            { keepDefaultValues: true },
         );

         return () => {};
      }, [contentDetail, form, id_kegiatan_pendukung, isLoading, isLoadingDetail, results]);

      return (
         <Skeleton
            loading={isLoading || isLoadingDetail}
            name="perkuliahan_kegiatan_pendukung_detail_data_kegiatan_forms_sebaran_prodi"
            className="mt-4"
         >
            <form.Field name="sebaran_kegiatan_pendukung" mode="array">
               {(selector) => {
                  const values: SebaranProdiFormValue[] = selector.state?.value ?? [];

                  const groupByFakultas = _.groupBy(values, "id_fakultas");

                  return (
                     <FieldSet className="mt-4">
                        <FieldLegend>Sebaran Program Studi</FieldLegend>
                        <FieldGroup className="gap-1">
                           {Object.keys(groupByFakultas).map((id_fakultas, index) => {
                              const fakultas = values.find((e) => e.id_fakultas === id_fakultas);
                              const groupItems = groupByFakultas[id_fakultas];
                              const groupIndices = groupItems.map((item) =>
                                 values.findIndex((v) => v.id_program_studi === item.id_program_studi),
                              );

                              return (
                                 <div key={id_fakultas} className={index !== 0 ? "mt-4" : ""}>
                                    <form.Subscribe selector={(state) => state.values.sebaran_kegiatan_pendukung}>
                                       {(state) => {
                                          return (
                                             <div className="flex items-center gap-2">
                                                <FieldGroup>
                                                   <Field orientation="horizontal">
                                                      <Checkbox
                                                         id={`fakultas-${id_fakultas}`}
                                                         checked={state
                                                            .filter((e) => e.id_fakultas === id_fakultas)
                                                            .some((e) => e.checked === true)}
                                                         onCheckedChange={(checked) => {
                                                            groupIndices.forEach((i) => {
                                                               form.setFieldValue(
                                                                  `sebaran_kegiatan_pendukung[${i}].checked`,
                                                                  checked === true,
                                                               );
                                                            });
                                                         }}
                                                      />
                                                      <Label htmlFor={`fakultas-${id_fakultas}`}>{fakultas?.fakultas.nama}</Label>
                                                   </Field>
                                                </FieldGroup>
                                             </div>
                                          );
                                       }}
                                    </form.Subscribe>

                                    <div className="ml-6 mt-1 grid grid-cols-2 gap-x-10 gap-y-1">
                                       {groupItems.map((item) => {
                                          const realIdx = values.findIndex((v) => v.id_program_studi === item.id_program_studi);

                                          return (
                                             <form.AppField
                                                key={item.id_program_studi}
                                                name={`sebaran_kegiatan_pendukung[${realIdx}].checked`}
                                             >
                                                {(field) => (
                                                   <field.Checkbox
                                                      checked={field.state.value}
                                                      onCheckedChange={(value: boolean | undefined) =>
                                                         form.setFieldValue(
                                                            `sebaran_kegiatan_pendukung[${realIdx}].checked`,
                                                            value === true,
                                                         )
                                                      }
                                                      className="justify-start!"
                                                      description={joinNullable(item.tingkat_pend.jenjang, item.nama)}
                                                   />
                                                )}
                                             </form.AppField>
                                          );
                                       })}
                                    </div>
                                 </div>
                              );
                           })}
                        </FieldGroup>
                     </FieldSet>
                  );
               }}
            </form.Field>
         </Skeleton>
      );
   },
});
