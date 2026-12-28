import { FieldGroup, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { appFormsValuesDetail, endpoint, type ContentOptionsForms } from "../../../../utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { enumToLabel, useSelectOptions } from "@/lib/utils";
import { getFieldError } from "@/hooks/get-field-error";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { Skeleton } from "boneyard-js/react";
import { Separator } from "@/components/ui/separator";

export const FormsAddDetailTahap = withForm({
   defaultValues: appFormsValuesDetail,
   render: function Render({ form }) {
      const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptionsForms>({
         endpoint: `${endpoint}/detail-tahap`,
         id: "options-forms",
      });

      const optionsTahap = useSelectOptions(contentOptions?.tahap_tugas_akhir ?? [], "id", "nama");
      const optionsIyaTidak = useSelectOptions(
         Object.keys(iya_tidak).map((item) => ({
            value: item,
            label: enumToLabel(item).toUpperCase(),
         })) ?? [],
         "value",
         "label",
      );

      return (
         <Skeleton loading={isLoadingOptions} name="perkuliahan_data_tugas_akhir_aturan_detail_form_detail_tahap" className="mt-4">
            <Separator className="mt-4" />
            <FieldSet className="mt-4">
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField
                        name="urutan"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => <field.Input col="1" label="Urutan" type="number" error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField
                        name="id_tahap_tugas_akhir"
                        validators={{
                           onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsTahap))(String(value)),
                        }}
                     >
                        {(field) => <field.Select col="3" label="Tahapan" error={getFieldError(field)} options={optionsTahap} />}
                     </form.AppField>
                     <form.AppField
                        name="apakah_ujian"
                        validators={{
                           onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsIyaTidak))(String(value)),
                        }}
                     >
                        {(field) => <field.Select col="2" label="Ujian" error={getFieldError(field)} options={optionsIyaTidak} />}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </Skeleton>
      );
   },
});
