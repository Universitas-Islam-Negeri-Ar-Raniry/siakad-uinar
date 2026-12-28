import { FieldGroup, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { enumToLabel, useSelectOptions } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { defaultValuesPosisiPekerjaan, endpointPosisiPekerjaan, type ContentOptionsPosisiPekerjaan } from "../../../../utils";

export const FormsPosisiPekerjaan = withForm({
   defaultValues: defaultValuesPosisiPekerjaan,
   props: {
      isLoadingDetail: false as boolean,
   },
   render: function Render({ form, isLoadingDetail }) {
      const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptionsPosisiPekerjaan>({
         endpoint: endpointPosisiPekerjaan,
         id: "form-options",
      });

      const optionsPosisiPekerjaan = useSelectOptions(contentOptions?.posisi_pekerjaan ?? [], "id", "nama");
      const optionsIyaTidak = useSelectOptions(
         Object.keys(iya_tidak).map((item) => ({
            value: item,
            label: enumToLabel(item),
         })),
         "value",
         "label",
      );

      return (
         <Skeleton loading={isLoadingOptions || isLoadingDetail} name="data_pelengkap_mitra_daftar_mitra_detail_posisi_pekerjaan_forms">
            <FieldSet>
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField
                        name="id_posisi_pekerjaan"
                        validators={{
                           onChange: ({ value }) =>
                              composeValidators(required, (val) => notInList(val, optionsPosisiPekerjaan))(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Combobox
                              label="Posisi Pekerjaan"
                              col="10"
                              error={getFieldError(field)}
                              options={optionsPosisiPekerjaan}
                              required
                           />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="aktif"
                        validators={{
                           onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsIyaTidak))(String(value)),
                        }}
                     >
                        {(field) => <field.Select label="Aktif" col="2" error={getFieldError(field)} options={optionsIyaTidak} required />}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </Skeleton>
      );
   },
});
