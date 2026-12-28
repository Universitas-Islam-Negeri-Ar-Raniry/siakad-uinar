import { FieldGroup, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { appFormsValuesDetail, endpoint, type ContentOptionsForms } from "../../../../utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { getFieldError } from "@/hooks/get-field-error";
import { enumToLabel, useSelectOptions } from "@/lib/utils";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";

export const FormsAddSyaratTugasAkhir = withForm({
   defaultValues: appFormsValuesDetail,
   props: {
      defaultSelectedTabs: "" as string,
   },
   render: function Render({ form, defaultSelectedTabs }) {
      const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptionsForms>({
         endpoint: `${endpoint}/syarat-tugas-akhir`,
         id: "options-forms",
      });

      const optionsSyarat = useSelectOptions(contentOptions?.referensi_tugas_akhir ?? [], "id", "nama");
      const optionsIyaTidak = useSelectOptions(
         Object.keys(iya_tidak).map((item) => ({
            value: item,
            label: enumToLabel(item).toUpperCase(),
         })),
         "value",
         "label",
      );

      form.reset(
         {
            ...appFormsValuesDetail,
            id_tahap_aturan_tugas_akhir: defaultSelectedTabs,
         },
         { keepDefaultValues: true },
      );

      if (isLoadingOptions) {
         return <div>loading...</div>;
      }

      return (
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="id_referensi_tugas_akhir"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsSyarat))(String(value)),
                     }}
                  >
                     {(field) => <field.Combobox col="5" label="Syarat" error={getFieldError(field)} options={optionsSyarat} />}
                  </form.AppField>
                  <form.AppField name="keterangan">{(field) => <field.Input col="6" label="Keterangan" />}</form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="upload_berkas"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsIyaTidak))(String(value)),
                     }}
                  >
                     {(field) => <field.Select col="2" label="Upload Berkas" error={getFieldError(field)} options={optionsIyaTidak} />}
                  </form.AppField>
                  <form.AppField name="jumlah_dokumen">
                     {(field) => <field.Input type="number" col="2" label="Jumlah Dokumen" />}
                  </form.AppField>
                  <form.AppField
                     name="aktif"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsIyaTidak))(String(value)),
                     }}
                  >
                     {(field) => <field.Select col="2" label="Aktif" options={optionsIyaTidak} error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
