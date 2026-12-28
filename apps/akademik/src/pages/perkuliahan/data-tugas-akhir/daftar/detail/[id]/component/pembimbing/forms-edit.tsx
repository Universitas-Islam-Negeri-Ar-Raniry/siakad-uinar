import { withForm } from "@/hooks/form";
import { appFormsValues, endpoint } from "../../../../utils";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useEffect, useState } from "react";
import { useCariPegawai } from "@/lib/simpeg";
import { useDeferredQuery } from "@/hooks/use-deferred-query";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { getFieldError } from "@/hooks/get-field-error";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { mapDosenPembimbingTaToFormValues, type DosenPembimbingTa } from "@/lib/types/dosen_pembimbing_ta";
import { Skeleton } from "boneyard-js/react";
import { Separator } from "@/components/ui/separator";

export const FormsEditPembimbing = withForm({
   defaultValues: appFormsValues,
   props: {
      detailID: "" as string,
   },
   render: function Render({ form, detailID }) {
      const [cariDosen, setCariDosen] = useState<string>("");

      const { data: daftarDosen } = useCariPegawai(useDeferredQuery(cariDosen));

      const optionsDosen = useSelectOptions(daftarDosen, "id", "id.nama");

      const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<DosenPembimbingTa>({
         endpoint: `${endpoint}/pembimbing`,
         id: detailID,
      });

      useEffect(() => {
         if (isLoadingDetail || !contentDetail) return;
         form.reset(
            {
               ...appFormsValues,
               ...mapDosenPembimbingTaToFormValues(contentDetail),
            },
            { keepDefaultValues: true },
         );

         return () => {};
      }, [contentDetail, form, isLoadingDetail]);

      const selectedDosen = [
         {
            value: String(contentDetail?.nip),
            label: joinNullable(contentDetail?.nip, contentDetail?.nama),
         },
      ];

      return (
         <Skeleton loading={isLoadingDetail} name="perkuliahan_data_tugas_akhir_daftar_detail_pembimbing_forms">
            <Separator className="mt-4" />
            <FieldSet className="mt-4">
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField
                        name="nip"
                        validators={{
                           onChange: ({ value }) => {
                              if (value) {
                                 const selectedDosen = optionsDosen.find((e) => e.value === value);
                                 form.setFieldValue("nama", String(selectedDosen?.nama));
                              }

                              return composeValidators(required, (val) => notInList(val, [...optionsDosen, ...selectedDosen]))(
                                 String(value),
                              );
                           },
                        }}
                     >
                        {(field) => (
                           <field.Combobox
                              col="6"
                              label="Dosen Pembimbing"
                              onSearch={setCariDosen}
                              options={[...optionsDosen, ...selectedDosen]}
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="pembimbing_ke"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Select
                              col="2"
                              label="Pembimbing Ke"
                              options={Array.from({ length: 9 }, (_, index) => {
                                 const value = String(index + 1);

                                 return {
                                    value,
                                    label: value,
                                 };
                              })}
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </Skeleton>
      );
   },
});
